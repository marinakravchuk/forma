import { test, type Page, type Locator, type TestInfo, type TestStepInfo } from '@playwright/test';
import { Routes } from '../config/routes';

type Surface = 'page' | 'locator' | 'frameLocator' | 'keyboard' | 'mouse' | 'touchscreen';

const locatorMethods = new Set([
  'locator', 'getByRole', 'getByLabel', 'getByText', 'getByTestId', 'getByPlaceholder',
  'getByAltText', 'getByTitle', 'filter', 'first', 'last', 'nth', 'and', 'or', 'describe',
]);
const actionMethods = new Set([
  'goto', 'goBack', 'goForward', 'reload', 'setContent', 'click', 'dblclick', 'tap',
  'fill', 'clear', 'check', 'uncheck', 'setChecked', 'selectOption', 'setInputFiles',
  'press', 'pressSequentially', 'type', 'hover', 'focus', 'blur', 'dragTo',
  'dragAndDrop', 'scrollIntoViewIfNeeded', 'dispatchEvent', 'insertText', 'down',
  'up', 'move', 'wheel',
]);
const actionLabels: Record<string, string> = {
  click: 'Click', dblclick: 'Double-click', tap: 'Tap', fill: 'Fill', clear: 'Clear',
  check: 'Select', uncheck: 'Deselect', selectOption: 'Select option in',
  setInputFiles: 'Upload files to', press: 'Press key in', pressSequentially: 'Type in',
  type: 'Type in', hover: 'Hover over', focus: 'Focus', blur: 'Leave',
  dragTo: 'Drag', dragAndDrop: 'Drag and drop', scrollIntoViewIfNeeded: 'Scroll to',
  dispatchEvent: 'Dispatch event on', insertText: 'Insert text with',
  down: 'Press', up: 'Release', move: 'Move', wheel: 'Scroll with',
};

function actionTitle(target: object, surface: Surface, method: string, args: unknown[]) {
  if (method === 'goto') {
    const route = Object.entries(Routes).find(([, value]) => value === args[0]);
    return `Open ${route?.[0] ?? 'page'}`;
  }
  if (method === 'goBack') return 'Go back';
  if (method === 'goForward') return 'Go forward';
  if (method === 'reload') return 'Reload page';
  if (method === 'setContent') return 'Set page content';
  const label = surface === 'locator' ? (target as Locator).description() ?? 'element' : surface;
  const action = method === 'setChecked' ? args[0] ? 'Select' : 'Deselect' : actionLabels[method];
  return `${action ?? 'Interact with'} ${label}`;
}

const activeReports = new WeakMap<TestInfo, UiScreenshots>();
const originalObjects = new WeakMap<object, object>();

function isObject(value: unknown): value is object {
  return value !== null && typeof value === 'object';
}

export function unwrap(value: unknown, nested = false): unknown {
  if (!isObject(value)) return value;
  const original = originalObjects.get(value);
  if (original) return original;
  if (!nested) return value;
  if (Array.isArray(value)) return value.map(item => unwrap(item, true));
  if (Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, unwrap(item, true)]));
  }
  return value;
}

export function currentScreenshots() {
  return activeReports.get(test.info());
}

export async function useScreenshots(page: Page, testInfo: TestInfo, use: (page: Page) => Promise<void>) {
  const report = new UiScreenshots(page);
  activeReports.set(testInfo, report);
  try {
    await use(report.wrap(page, 'page'));
  } finally {
    activeReports.delete(testInfo);
  }
}

export class UiScreenshots {
  private sequence = 0;
  private readonly proxies = new WeakMap<object, object>();

  constructor(private readonly page: Page) {}

  private async capture(title: string, step: TestStepInfo) {
    const body = await this.page.screenshot({ fullPage: true, animations: 'disabled' });
    await step.attach(`${String(++this.sequence).padStart(2, '0')}. ${title}.png`, {
      body,
      contentType: 'image/png',
    });
  }

  async record<T>(title: string, operation: () => T | Promise<T>): Promise<T> {
    return test.step(title, async step => {
      let result: T;
      try {
        result = await operation();
      } catch (error) {
        await this.capture(title, step).catch(() => undefined);
        throw error;
      }
      await this.capture(title, step);
      return result;
    });
  }

  wrap<T extends object>(target: T, surface: Surface): T {
    const existing = this.proxies.get(target);
    if (existing) return existing as T;
    const proxy = new Proxy(target, {
      get: (object, key) => {
        const value: unknown = Reflect.get(object, key, object);
        if (typeof key !== 'string') return value;
        if (['keyboard', 'mouse', 'touchscreen'].includes(key) && isObject(value)) {
          return this.wrap(value, key as Surface);
        }
        if (typeof value !== 'function') return value;
        return (...args: unknown[]) => {
          const invoke = () => Reflect.apply(value, object, args.map(arg => unwrap(arg, true)));
          if (actionMethods.has(key)) {
            return this.record(actionTitle(object, surface, key, args), invoke);
          }
          const result: unknown = invoke();
          if (key === 'all' && surface === 'locator') {
            return Promise.resolve(result).then(items => {
              if (!Array.isArray(items)) throw new Error('Locator.all() must return an array');
              return items.map(item => this.wrap(item, 'locator'));
            });
          }
          if (isObject(result)) {
            if (key === 'frameLocator' || key === 'contentFrame') return this.wrap(result, 'frameLocator');
            if (locatorMethods.has(key) || key === 'owner') return this.wrap(result, 'locator');
          }
          return result;
        };
      },
    });
    this.proxies.set(target, proxy);
    originalObjects.set(proxy, target);
    return proxy;
  }
}
