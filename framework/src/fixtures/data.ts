import type { TestFixture } from '@playwright/test';
import type { CaseData } from '../models/testData';

export function createDataFixture<Data extends object>(template: Data): TestFixture<CaseData<Data>, {}> {
  return async ({}, use) => {
    await use(structuredClone(template) as CaseData<Data>);
  };
}
