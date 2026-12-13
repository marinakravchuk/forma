import { randomUUID } from 'node:crypto';

export function uniqueEmail(template: string): string {
  if (!template.includes('{uuid}')) throw new Error('A unique email template must contain {uuid}.');
  return template.replaceAll('{uuid}', randomUUID());
}
