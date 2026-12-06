import { describe, expect, it } from 'vitest';
import { createDefaultRegistry } from '../../src/core/create-default-registry';

describe('createDefaultRegistry', () => {
  it('registers built-in providers for every documented supported language', () => {
    const registry = createDefaultRegistry();
    for (const language of ['json', 'jsonc', 'sql', 'yaml', 'javascript', 'typescript', 'html', 'css', 'markdown']) {
      expect(registry.isLanguageSupported(language)).toBe(true);
    }
  });

  it('declares no provider for a language outside this release scope', () => {
    const registry = createDefaultRegistry();
    expect(registry.isLanguageSupported('python')).toBe(false);
  });
});
