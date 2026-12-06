import * as vscode from 'vscode';
import { CONFIG_SECTION, DEFAULT_FORMAT_OPTIONS } from '../../shared/constants';
import type { FormatOptions, SqlDialect } from '../../shared/types';

const VALID_SQL_DIALECTS: readonly SqlDialect[] = ['sql', 'mysql', 'postgresql', 'sqlite', 'tsql'];
const VALID_KEYWORD_CASES = ['preserve', 'upper', 'lower'] as const;
const VALID_INDENT_STYLES = ['space', 'tab'] as const;

/**
 * Centralized, typed access to user/workspace configuration. Reads are
 * resolved fresh on every call (cheap — VS Code caches internally) so
 * settings changes apply without requiring a restart.
 */
export class ConfigurationService {
  constructor(private readonly resourceUri?: vscode.Uri) {}

  private section(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration(CONFIG_SECTION, this.resourceUri);
  }

  getFormatOptions(): FormatOptions {
    const cfg = this.section();

    const indentStyle = this.oneOf(cfg.get('indentStyle'), VALID_INDENT_STYLES, DEFAULT_FORMAT_OPTIONS.indentStyle);
    const indentSize = this.positiveInt(cfg.get('indentSize'), DEFAULT_FORMAT_OPTIONS.indentSize);
    const maxLineWidth = this.positiveInt(cfg.get('maxLineWidth'), DEFAULT_FORMAT_OPTIONS.maxLineWidth);
    const trimTrailingWhitespace = this.bool(
      cfg.get('trimTrailingWhitespace'),
      DEFAULT_FORMAT_OPTIONS.trimTrailingWhitespace,
    );
    const insertFinalNewline = this.bool(cfg.get('insertFinalNewline'), DEFAULT_FORMAT_OPTIONS.insertFinalNewline);

    const jsonSortKeys = this.bool(cfg.get('json.sortKeys'), DEFAULT_FORMAT_OPTIONS.json.sortKeys);
    const jsonIndentSize = this.positiveInt(cfg.get('json.indentSize'), indentSize);

    const sqlDialect = this.oneOf(cfg.get('sql.dialect'), VALID_SQL_DIALECTS, DEFAULT_FORMAT_OPTIONS.sql.dialect);
    const sqlKeywordCase = this.oneOf(
      cfg.get('sql.keywordCase'),
      VALID_KEYWORD_CASES,
      DEFAULT_FORMAT_OPTIONS.sql.keywordCase,
    );
    const sqlIndentSize = this.positiveInt(cfg.get('sql.indentSize'), indentSize);

    return {
      indentStyle,
      indentSize,
      maxLineWidth,
      trimTrailingWhitespace,
      insertFinalNewline,
      json: {
        sortKeys: jsonSortKeys,
        indentSize: jsonIndentSize,
      },
      sql: {
        dialect: sqlDialect,
        keywordCase: sqlKeywordCase,
        indentSize: sqlIndentSize,
      },
    };
  }

  getFormatOnSave(): boolean {
    return this.bool(this.section().get('formatOnSave'), false);
  }

  getNotificationsEnabled(): boolean {
    return this.bool(this.section().get('enableNotifications'), true);
  }

  getFormatterPriority(): readonly string[] {
    const value = this.section().get('formatterPriority');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  }

  async setSqlDialect(dialect: SqlDialect): Promise<void> {
    await this.section().update('sql.dialect', dialect, vscode.ConfigurationTarget.Global);
  }

  async setFormatterPriority(priority: readonly string[]): Promise<void> {
    await this.section().update('formatterPriority', priority, vscode.ConfigurationTarget.Global);
  }

  private bool(value: unknown, fallback: boolean): boolean {
    return typeof value === 'boolean' ? value : fallback;
  }

  private positiveInt(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
  }

  private oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
    return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
  }
}
