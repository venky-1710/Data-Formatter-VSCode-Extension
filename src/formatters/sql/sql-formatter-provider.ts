import { format as formatSql, type FormatOptionsWithLanguage } from 'sql-formatter';
import type { FormatRequest, FormatResult, FormatterProvider, SqlDialect } from '../../shared/types';
import { makeError } from '../../core/formatter-errors';
import { applyTextPostProcessing } from '../../shared/utilities/text-post-processing';

const DIALECT_MAP: Record<SqlDialect, FormatOptionsWithLanguage['language']> = {
  sql: 'sql',
  mysql: 'mysql',
  postgresql: 'postgresql',
  sqlite: 'sqlite',
  tsql: 'tsql',
};

/**
 * SQL formatting backed by the `sql-formatter` library, which supports
 * dialect-aware tokenization (MySQL, PostgreSQL, SQLite, T-SQL, standard
 * SQL). Oracle/PL-SQL is not in this library's supported dialect list and
 * is therefore not claimed as supported — see docs/LANGUAGE_SUPPORT.md.
 */
export class SqlFormatterProvider implements FormatterProvider {
  readonly id = 'builtin.sql-formatter';
  readonly displayName = 'Data Formatter (SQL)';
  readonly languages = ['sql'] as const;
  readonly priority = 100;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async format(request: FormatRequest): Promise<FormatResult> {
    const { text, options } = request;

    try {
      const formatted = formatSql(text, {
        language: DIALECT_MAP[options.sql.dialect],
        tabWidth: options.sql.indentSize,
        useTabs: options.indentStyle === 'tab',
        keywordCase: options.sql.keywordCase === 'preserve' ? 'preserve' : options.sql.keywordCase,
        linesBetweenQueries: 2,
      });
      return { ok: true, text: applyTextPostProcessing(formatted, options) };
    } catch (error) {
      return {
        ok: false,
        error: makeError(
          'invalid_syntax',
          `Unable to format SQL: ${error instanceof Error ? error.message : String(error)}`,
          error,
        ),
      };
    }
  }
}
