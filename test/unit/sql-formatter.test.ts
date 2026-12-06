import { describe, expect, it } from 'vitest';
import { SqlFormatterProvider } from '../../src/formatters/sql/sql-formatter-provider';
import { DEFAULT_FORMAT_OPTIONS } from '../../src/shared/constants';

const provider = new SqlFormatterProvider();

function options(overrides: Partial<typeof DEFAULT_FORMAT_OPTIONS.sql> = {}) {
  return { ...DEFAULT_FORMAT_OPTIONS, sql: { ...DEFAULT_FORMAT_OPTIONS.sql, ...overrides } };
}

describe('SqlFormatterProvider', () => {
  it('formats a simple SELECT with uppercase keywords by default', async () => {
    const result = await provider.format({
      languageId: 'sql',
      text: 'select a, b from t where a = 1',
      options: options(),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toContain('SELECT');
      expect(result.text).toContain('FROM');
      expect(result.text).toContain('WHERE');
    }
  });

  it('lowercases keywords when keywordCase is lower', async () => {
    const result = await provider.format({
      languageId: 'sql',
      text: 'SELECT a FROM t',
      options: options({ keywordCase: 'lower' }),
    });
    if (result.ok) {
      expect(result.text).toContain('select');
      expect(result.text).not.toContain('SELECT');
    }
  });

  it('formats using the postgresql dialect without throwing', async () => {
    const result = await provider.format({
      languageId: 'sql',
      text: 'SELECT a FROM t WHERE a = $1',
      options: options({ dialect: 'postgresql' }),
    });
    expect(result.ok).toBe(true);
  });

  it('formats using the tsql dialect without throwing', async () => {
    const result = await provider.format({
      languageId: 'sql',
      text: 'SELECT TOP 10 a FROM t',
      options: options({ dialect: 'tsql' }),
    });
    expect(result.ok).toBe(true);
  });

  it('reports availability as true (no external dependency required)', async () => {
    expect(await provider.isAvailable()).toBe(true);
  });
});
