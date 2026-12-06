import { describe, expect, it } from 'vitest';
import { JsonFormatterProvider, minifyJson } from '../../src/formatters/json/json-formatter';
import { DEFAULT_FORMAT_OPTIONS } from '../../src/shared/constants';

const provider = new JsonFormatterProvider();

function options(overrides: Partial<typeof DEFAULT_FORMAT_OPTIONS> = {}) {
  return { ...DEFAULT_FORMAT_OPTIONS, ...overrides };
}

describe('JsonFormatterProvider', () => {
  it('pretty-prints JSON with the configured indent size', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"b":1,"a":2}',
      options: options({ json: { sortKeys: false, indentSize: 2 } }),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toBe('{\n  "b": 1,\n  "a": 2\n}\n');
    }
  });

  it('preserves key order by default', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"z":1,"a":2}',
      options: options(),
    });
    if (result.ok) {
      expect(result.text.indexOf('"z"')).toBeLessThan(result.text.indexOf('"a"'));
    }
  });

  it('sorts keys when sortKeys is enabled', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"z":1,"a":2}',
      options: options({ json: { sortKeys: true, indentSize: 2 } }),
    });
    if (result.ok) {
      expect(result.text.indexOf('"a"')).toBeLessThan(result.text.indexOf('"z"'));
    }
  });

  it('uses tab indentation when configured', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"a":1}',
      options: options({ indentStyle: 'tab' }),
    });
    if (result.ok) {
      expect(result.text).toContain('\t"a"');
    }
  });

  it('never mutates data values during formatting', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"count": 42, "name": "unchanged"}',
      options: options(),
    });
    if (result.ok) {
      const parsed = JSON.parse(result.text);
      expect(parsed.count).toBe(42);
      expect(parsed.name).toBe('unchanged');
    }
  });

  it('returns a structured invalid_syntax error for malformed JSON', async () => {
    const result = await provider.format({
      languageId: 'json',
      text: '{"a": }',
      options: options(),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('invalid_syntax');
    }
  });

  it('formats JSONC by stripping comments without touching string contents', async () => {
    const result = await provider.format({
      languageId: 'jsonc',
      text: '{\n  // a comment\n  "url": "http://example.com" // trailing\n}',
      options: options(),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      const parsed = JSON.parse(result.text);
      expect(parsed.url).toBe('http://example.com');
    }
  });
});

describe('minifyJson', () => {
  it('produces a single-line minified representation', () => {
    const result = minifyJson('{\n  "a": 1,\n  "b": [1, 2, 3]\n}\n');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toBe('{"a":1,"b":[1,2,3]}');
    }
  });

  it('returns an error for invalid JSON input', () => {
    const result = minifyJson('{not valid json}');
    expect(result.ok).toBe(false);
  });
});
