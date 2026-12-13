import { readdirSync, readFileSync } from 'node:fs';
import { parseSync } from 'rolldown/utils';

const read = path => readFileSync(path, 'utf8');
const layers = ['API', 'UI', 'MOCKED', 'E2E'];
const files = readdirSync('tests', { recursive: true }).filter(file => file.endsWith('.spec.ts')).sort();
const ids = new Set();
const issues = [];
const selectedTags = new Set();
const counts = { specs: files.length, steps: 0, assertions: 0 };
const tags = new Map([...read('framework/src/constants/tags.ts').matchAll(/^\s*(\w+):\s*'(@[\w-]+)'/gm)].map(([, key, value]) => [key, value]));

function* nodes(item) {
  if (!item || typeof item !== 'object') return;
  if (item.type) yield item;
  for (const child of Object.values(item)) yield* nodes(child);
}

function name(node) {
  if (node?.type === 'Identifier') return node.name;
  if (node?.type === 'MemberExpression' && !node.computed) return name(node.object) + '.' + node.property.name;
  return '';
}

const calls = node => [...nodes(node)].filter(item => item.type === 'CallExpression');
const isAssertion = call => ['expect', 'expect.soft'].includes(name(call.callee));
const isStep = call => name(call.callee) === 'test.step';
const nonempty = value => value && typeof value === 'object' && Object.keys(value).length > 0;
const text = node => typeof node?.value === 'string' ? node.value.trim() : '';

function validate(file) {
  const path = 'tests/' + file;
  const source = read(path);
  const fail = (node, message) => {
    const line = source.slice(0, node?.start ?? 0).split('\n').length;
    issues.push({ path, line, message });
  };
  const [layer, feature, id, filename] = file.split('/');
  if (!layers.includes(layer.toUpperCase()) || !feature || !/^[A-Z][A-Z0-9-]*-\d{3}$/.test(id) || filename !== id + '.spec.ts') {
    return fail(null, 'Use tests/<layer>/<feature>/<ID>/<ID>.spec.ts.');
  }
  if (ids.has(id)) fail(null, 'Case ID must be unique.');
  ids.add(id);
  const folder = path.slice(0, -filename.length);
  const dataName = id + '.data.json';
  if (readdirSync(folder).length !== 2) fail(null, 'Keep only the spec and its data file in the case folder.');
  const data = JSON.parse(read(folder + dataName));
  const manual = read('docs/test-cases/' + id + '.md');
  const variants = data.variants;
  const expected = nonempty(data.expected) || (Array.isArray(variants) && variants.length && variants.every(v =>
    nonempty(v.expected) || (Number.isInteger(v.status) && v.error?.trim())));
  if (!expected) fail(null, 'Provide expected data for the case or every variant.');
  if (!manual.startsWith('# ' + id + ' ') || !manual.includes(file)) fail(null, 'Link the manual case to the matching ID and spec.');

  const { program, errors } = parseSync(file, source);
  if (errors.length) return fail(null, errors[0].message);
  const imports = program.body.filter(node => node.type === 'ImportDeclaration');
  if (!imports.some(node => node.source.value === '@forma/framework/constants' && node.specifiers.some(spec => spec.local.name === 'Tags'))) {
    fail(null, 'Use Tags from the shared framework.');
  }
  if (!imports.some(node => node.source.value === './' + dataName)) fail(null, 'Import the matching case data.');
  const all = calls(program);
  for (const call of all) {
    if (/^test(?:\.(?:describe|step))?\.(?:skip|fixme|only)$/.test(name(call.callee))) {
      fail(call, 'Remove skipped or focused tests and steps before review.');
    }
  }
  const tests = all.filter(node => name(node.callee) === 'test');
  if (tests.length !== 1) return fail(null, 'Declare exactly one runnable test.');
  const [title, options, body] = tests[0].arguments;
  if (!text(title).startsWith(id + ' | ')) fail(title, 'Start the test title with the case ID.');
  const tagList = options?.properties?.find(p => p.key?.name === 'tag')?.value;
  const keys = (tagList?.elements ?? []).map(tag => tag?.object?.name === 'Tags' ? name(tag).slice(5) : '');
  const layerKey = layer.toUpperCase();
  if (keys.filter(key => layers.includes(key)).length !== 1 || !keys.includes(layerKey)) {
    fail(tagList ?? options, 'Use exactly one layer tag matching this folder, Tags.' + layerKey + '.');
  }
  if (keys.some(key => !tags.has(key)) || new Set(keys).size !== keys.length) fail(tagList, 'Use distinct tags from Tags.');
  for (const key of keys) selectedTags.add(tags.get(key));
  if (layer === 'api' && keys.includes('SCREENSHOTS')) fail(tagList, 'Screenshots require a browser test.');
  const documented = manual.split('\n').find(line => line.includes('**Tags:'))?.match(/@[\w-]+/g) ?? [];
  if (keys.map(key => tags.get(key)).sort().join() !== documented.sort().join()) fail(tagList, 'Match the tags in the manual case.');

  const hooks = all.filter(item => name(item.callee) === 'test.beforeEach');
  if (hooks.length > 1 || hooks.some(hook => text(hook.arguments[0]) !== 'Preconditions')) fail(hooks[0], 'Use a single named Preconditions hook.');
  const steps = calls(body).filter(isStep);
  const awaited = new Set([...nodes(body)].filter(item => item.type === 'AwaitExpression').map(item => item.argument));
  const checked = new Set();
  const titles = [];
  let entries = 0;
  for (const step of steps) {
    const [label, callback] = step.arguments;
    const statements = callback?.body?.body;
    if (!awaited.has(step) || !Array.isArray(statements)) {
      fail(step, 'Await test.step with an inline block.');
      continue;
    }
    if (calls(callback).some(isStep)) fail(step, 'Do not nest steps.');
    if (text(label).startsWith('Entry point:')) {
      entries++;
      if (step !== steps[0] || layer === 'api') fail(step, 'Only browser cases start with Entry point.');
      const navigation = calls(callback).map(call => name(call.callee));
      if (!navigation.some(n => n.endsWith('.goto')) || navigation.some(n => !n.endsWith('.goto') && n !== 'Promise.all' && !n.startsWith('Routes.'))) {
        fail(step, 'Keep Entry point for navigation only.');
      }
      if (!manual.split(/\r?\n/).includes(text(label))) fail(step, 'Match the manual Entry point.');
      continue;
    }
    counts.steps++;
    if (label?.type === 'TemplateLiteral') {
      const prefix = label.expressions[0];
      const values = variants ?? data.input?.statuses;
      if (label.expressions.length !== 2 || label.quasis[0].value.cooked || !Array.isArray(values) || !values.length || prefix?.operator !== '+' || name(prefix.left) !== 'index' || prefix.right.value !== 1 || !label.quasis[1]?.value.raw.startsWith('. ')) {
        fail(label, 'Number each data-driven step from one.');
      } else {
        for (const value of values) {
          const field = name(label.expressions[1]);
          const suffix = field === 'status' ? value : value[field.split('.')[1]];
          titles.push((titles.length + 1) + label.quasis[1].value.cooked + suffix + label.quasis[2]?.value.cooked);
        }
      }
    } else {
      if (!text(label).startsWith((titles.length + 1) + '. ')) fail(label, 'Use consecutive numbered steps starting at 1.');
      titles.push(text(label));
    }
    let asserting = false;
    for (const statement of statements) {
      const expression = statement.expression;
      const matcher = expression?.type === 'AwaitExpression' ? expression.argument : expression;
      let target = matcher?.callee?.object;
      if (target?.property?.name === 'not') target = target.object;
      if (target?.type !== 'CallExpression' || !isAssertion(target)) {
        if (asserting) fail(statement, 'Move actions and reads before assertions or start a new step.');
        continue;
      }
      if (statement === statements[0]) fail(statement, 'Perform an action or read a result before checking it.');
      if (layer !== 'api' && expression.type !== 'AwaitExpression') fail(statement, 'Await browser assertions.');
      if ([...nodes(matcher)].some(node => node.type === 'AwaitExpression')) fail(statement, 'Read values before checking them.');
      const message = target.arguments[1];
      if (!message || (message.type === 'Literal' && !text(message)) || (message.type === 'TemplateLiteral' && !message.expressions.length && !message.quasis[0].value.cooked.trim()) || name(message) === 'undefined') fail(statement, 'Give every expect a descriptive message.');
      checked.add(target);
      asserting = true;
      counts.assertions++;
    }
    if (!asserting) fail(step, 'End the numbered step with an assertion.');
  }
  if (layer !== 'api' && entries !== 1) fail(title, 'Start with one unnumbered Entry point.');
  if (!titles.length) fail(title, 'Include at least one numbered step.');
  for (const call of all) {
    if (isAssertion(call) && !checked.has(call)) fail(call, 'Keep assertions at the end of numbered steps only.');
    if (isStep(call) && !steps.includes(call)) fail(call, 'Keep steps inside the test.');
  }
  const rows = [...manual.matchAll(/^\|\s*(\d+\. [^|]+?)\s*\|\s*(.*?)\s*\|\s*$/gm)];
  if (rows.length !== titles.length || rows.some((row, i) => row[1] !== titles[i] || !row[2])) {
    fail(title, 'Match the numbered manual steps and include every expected result.');
  }
}

for (const file of files) {
  try {
    validate(file);
  } catch (error) {
    issues.push({ path: 'tests/' + file, line: 1, message: error.message });
  }
}
for (const file of readdirSync('tests', { recursive: true }).filter(file => file.endsWith('.data.json'))) {
  if (!files.includes(file.replace(/\.data\.json$/, '.spec.ts'))) {
    issues.push({ path: 'tests/' + file, line: 1, message: 'Missing matching spec.' });
  }
}
for (const tag of ['@api', '@ui', '@e2e', '@mocked', '@smoke']) {
  if (!selectedTags.has(tag)) issues.push({ path: 'tests', line: 1, message: 'Missing required suite tag ' + tag + '.' });
}
if (!files.length) issues.push({ path: 'tests', line: 1, message: 'No test cases found.' });
if (process.argv.includes('--json')) console.log(JSON.stringify({ ...counts, issues }, null, 2));
else {
  for (const issue of issues) console.error(issue.path + ':' + issue.line + ' ' + issue.message);
  console.log(counts.specs + ' specs, ' + counts.steps + ' step definitions, ' + counts.assertions + ' assertions, ' + issues.length + ' issues.');
}
if (issues.length) process.exitCode = 1;
