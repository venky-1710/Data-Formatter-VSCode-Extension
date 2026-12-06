import { describe, expect, it } from 'vitest';
import { buildLanguageOptions } from '../../src/shared/webview/language-options';
import { SUPPORTED_LANGUAGES } from '../../src/shared/constants';

describe('buildLanguageOptions', () => {
  it('includes one option per supported language', () => {
    const options = buildLanguageOptions();
    expect(options.map((o) => o.id).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
  });

  it('gives every option a non-empty human-readable label', () => {
    for (const option of buildLanguageOptions()) {
      expect(option.label.length).toBeGreaterThan(0);
    }
  });

  it('labels json distinctly from jsonc', () => {
    const options = buildLanguageOptions();
    const json = options.find((o) => o.id === 'json');
    const jsonc = options.find((o) => o.id === 'jsonc');
    expect(json?.label).not.toBe(jsonc?.label);
  });
});
