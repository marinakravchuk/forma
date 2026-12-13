import { expect as baseExpect } from '@playwright/test';
import { currentScreenshots, unwrap } from './UiScreenshots';

function messageFrom(options: unknown) {
  if (typeof options === 'string') return options;
  if (options && typeof options === 'object' && 'message' in options) return String(options.message);
  return undefined;
}

function wrapMatchers<T extends object>(matchers: T, message?: string): T {
  return new Proxy(matchers, {
    get(target, key) {
      const value: unknown = Reflect.get(target, key, target);
      if (['not', 'resolves', 'rejects'].includes(String(key)) && value && typeof value === 'object') {
        return wrapMatchers(value, message);
      }
      if (typeof value !== 'function' || !String(key).startsWith('to')) return value;
      return (...args: unknown[]) => {
        const report = currentScreenshots();
        const assert = () => Reflect.apply(value, target, args.map(arg => unwrap(arg)));
        return report ? report.record(`Expected: ${message ?? String(key)}`, assert) : assert();
      };
    },
  });
}

function wrapExpect(original: typeof baseExpect): typeof baseExpect {
  return new Proxy(original, {
    apply(target, thisArg, args) {
      return wrapMatchers(Reflect.apply(target, thisArg, [unwrap(args[0]), ...args.slice(1)]), messageFrom(args[1]));
    },
    get(target, key) {
      const value: unknown = Reflect.get(target, key, target);
      if (typeof value !== 'function') return value;
      if (key === 'poll' || key === 'soft') {
        return (...args: unknown[]) => wrapMatchers(
          Reflect.apply(value, target, [unwrap(args[0]), ...args.slice(1)]), messageFrom(args[1]),
        );
      }
      if (key === 'configure' || key === 'extend') {
        return (...args: unknown[]) => wrapExpect(Reflect.apply(value, target, args));
      }
      return value;
    },
  });
}

export const expect = wrapExpect(baseExpect);
