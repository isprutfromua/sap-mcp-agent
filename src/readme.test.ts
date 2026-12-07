import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8');

describe('README', () => {
  it('documents an example dialogue and the demonstrated skills', () => {
    expect(readme).toMatch(/Example dialogue/);
    expect(readme).toMatch(/Skills demonstrated/);
  });
});
