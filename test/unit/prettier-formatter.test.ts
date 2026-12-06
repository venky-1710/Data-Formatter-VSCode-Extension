import { describe, expect, it } from 'vitest';
import { PrettierFormatterProvider } from '../../src/formatters/prettier/prettier-formatter-provider';
import { DEFAULT_FORMAT_OPTIONS } from '../../src/shared/constants';

const provider = new PrettierFormatterProvider();

describe('PrettierFormatterProvider', () => {
  it('declares every language it maps to a Prettier parser', () => {
    expect(provider.languages).toEqual(
      expect.arrayContaining(['javascript', 'typescript', 'html', 'css', 'scss', 'less', 'yaml', 'markdown']),
    );
  });

  it('formats JavaScript', async () => {
    const result = await provider.format({
      languageId: 'javascript',
      text: 'const x=1;function f(a,b){return a+b}',
      options: DEFAULT_FORMAT_OPTIONS,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toContain('const x = 1;');
    }
  });

  it('formats CSS', async () => {
    const result = await provider.format({
      languageId: 'css',
      text: '.a{color:red;}',
      options: DEFAULT_FORMAT_OPTIONS,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toContain('color: red;');
    }
  });

  it('returns unsupported_language for a language with no parser mapping', async () => {
    const result = await provider.format({
      languageId: 'python',
      text: 'x = 1',
      options: DEFAULT_FORMAT_OPTIONS,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('unsupported_language');
    }
  });

  it('returns invalid_syntax for unparsable input', async () => {
    const result = await provider.format({
      languageId: 'javascript',
      text: 'function ( { [ broken',
      options: DEFAULT_FORMAT_OPTIONS,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('invalid_syntax');
    }
  });
});
