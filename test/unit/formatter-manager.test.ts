import { describe, expect, it } from 'vitest';
import { FormatterManager } from '../../src/core/formatter-manager';
import { FormatterRegistry } from '../../src/core/formatter-registry';
import { DEFAULT_FORMAT_OPTIONS } from '../../src/shared/constants';
import type { FormatRequest, FormatterProvider } from '../../src/shared/types';

const baseRequest: FormatRequest = {
  languageId: 'json',
  text: '{}',
  options: DEFAULT_FORMAT_OPTIONS,
};

describe('FormatterManager', () => {
  it('returns an unsupported_language error when no provider matches', async () => {
    const manager = new FormatterManager(new FormatterRegistry(), () => []);
    const result = await manager.format(baseRequest);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('unsupported_language');
    }
  });

  it('returns provider_unavailable when the resolved provider reports unavailable', async () => {
    const registry = new FormatterRegistry();
    const provider: FormatterProvider = {
      id: 'unavailable',
      displayName: 'Unavailable',
      languages: ['json'],
      priority: 1,
      async isAvailable() {
        return false;
      },
      async format() {
        return { ok: true, text: '' };
      },
    };
    registry.register(provider);
    const manager = new FormatterManager(registry, () => []);
    const result = await manager.format(baseRequest);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('provider_unavailable');
    }
  });

  it('delegates to the resolved provider and returns its result', async () => {
    const registry = new FormatterRegistry();
    registry.register({
      id: 'ok',
      displayName: 'Ok',
      languages: ['json'],
      priority: 1,
      async isAvailable() {
        return true;
      },
      async format() {
        return { ok: true, text: '{\n  "a": 1\n}' };
      },
    });
    const manager = new FormatterManager(registry, () => []);
    const result = await manager.format(baseRequest);
    expect(result).toEqual({ ok: true, text: '{\n  "a": 1\n}' });
  });

  it('converts a thrown provider exception into a structured error result', async () => {
    const registry = new FormatterRegistry();
    registry.register({
      id: 'throws',
      displayName: 'Throws',
      languages: ['json'],
      priority: 1,
      async isAvailable() {
        return true;
      },
      async format() {
        throw new Error('boom');
      },
    });
    const manager = new FormatterManager(registry, () => []);
    const result = await manager.format(baseRequest);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toContain('boom');
    }
  });

  it('reports availability for every registered provider of a language', async () => {
    const registry = new FormatterRegistry();
    registry.register({
      id: 'a',
      displayName: 'A',
      languages: ['sql'],
      priority: 1,
      async isAvailable() {
        return true;
      },
      async format() {
        return { ok: true, text: '' };
      },
    });
    registry.register({
      id: 'b',
      displayName: 'B',
      languages: ['sql'],
      priority: 1,
      async isAvailable() {
        return false;
      },
      async format() {
        return { ok: true, text: '' };
      },
    });
    const manager = new FormatterManager(registry, () => []);
    const availability = await manager.checkAvailability('sql');
    expect(availability).toEqual({ a: true, b: false });
  });
});
