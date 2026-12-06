import { describe, expect, it } from 'vitest';
import { FormatterRegistry } from '../../src/core/formatter-registry';
import type { FormatRequest, FormatResult, FormatterProvider } from '../../src/shared/types';

function makeProvider(id: string, languages: string[], priority = 50): FormatterProvider {
  return {
    id,
    displayName: id,
    languages,
    priority,
    async isAvailable() {
      return true;
    },
    async format(_request: FormatRequest): Promise<FormatResult> {
      return { ok: true, text: 'formatted' };
    },
  };
}

describe('FormatterRegistry', () => {
  it('registers and retrieves a provider by id', () => {
    const registry = new FormatterRegistry();
    const provider = makeProvider('test.one', ['json']);
    registry.register(provider);
    expect(registry.getProvider('test.one')).toBe(provider);
  });

  it('throws when registering a duplicate id', () => {
    const registry = new FormatterRegistry();
    registry.register(makeProvider('dup', ['json']));
    expect(() => registry.register(makeProvider('dup', ['sql']))).toThrow(/already registered/);
  });

  it('filters providers by language', () => {
    const registry = new FormatterRegistry();
    registry.register(makeProvider('json-one', ['json']));
    registry.register(makeProvider('sql-one', ['sql']));
    expect(registry.getProvidersForLanguage('json').map((p) => p.id)).toEqual(['json-one']);
  });

  it('orders providers for the same language by priority, highest first', () => {
    const registry = new FormatterRegistry();
    registry.register(makeProvider('low', ['json'], 10));
    registry.register(makeProvider('high', ['json'], 90));
    const resolved = registry.resolveProvider('json');
    expect(resolved?.id).toBe('high');
  });

  it('honors an explicit user priority order over provider.priority', () => {
    const registry = new FormatterRegistry();
    registry.register(makeProvider('low', ['json'], 10));
    registry.register(makeProvider('high', ['json'], 90));
    const resolved = registry.resolveProvider('json', ['low']);
    expect(resolved?.id).toBe('low');
  });

  it('returns undefined for an unsupported language', () => {
    const registry = new FormatterRegistry();
    expect(registry.resolveProvider('cobol')).toBeUndefined();
    expect(registry.isLanguageSupported('cobol')).toBe(false);
  });
});
