/**
 * Declarative description of every setting the Settings Dashboard webview
 * can show/edit. Kept dependency-free (no `vscode` import) so it can be
 * unit tested directly and shared between the extension host and the
 * webview bundle without either needing the other's runtime.
 */
export type SettingFieldType = 'boolean' | 'number' | 'select';

export interface SelectOption {
  readonly label: string;
  readonly value: string;
}

export type SettingSection = 'General' | 'JSON' | 'SQL';

export interface SettingField {
  readonly key: string;
  readonly label: string;
  readonly description: string;
  readonly type: SettingFieldType;
  readonly section: SettingSection;
  readonly options?: readonly SelectOption[];
  readonly min?: number;
  readonly max?: number;
}

export const SETTINGS_SCHEMA: readonly SettingField[] = [
  {
    key: 'formatOnSave',
    label: 'Format on Save',
    description: 'Format supported documents automatically every time you save.',
    type: 'boolean',
    section: 'General',
  },
  {
    key: 'enableNotifications',
    label: 'Show Notifications',
    description: 'Show a success or error message after each format.',
    type: 'boolean',
    section: 'General',
  },
  {
    key: 'indentStyle',
    label: 'Indent Style',
    description: 'Use spaces or tabs for indentation.',
    type: 'select',
    section: 'General',
    options: [
      { label: 'Spaces', value: 'space' },
      { label: 'Tabs', value: 'tab' },
    ],
  },
  {
    key: 'indentSize',
    label: 'Indent Size',
    description: 'Number of spaces per indentation level.',
    type: 'number',
    section: 'General',
    min: 1,
    max: 16,
  },
  {
    key: 'maxLineWidth',
    label: 'Max Line Width',
    description: 'Preferred maximum line width for formatters that support it.',
    type: 'number',
    section: 'General',
    min: 20,
    max: 500,
  },
  {
    key: 'trimTrailingWhitespace',
    label: 'Trim Trailing Whitespace',
    description: 'Remove trailing whitespace from formatted output.',
    type: 'boolean',
    section: 'General',
  },
  {
    key: 'insertFinalNewline',
    label: 'Insert Final Newline',
    description: 'Ensure formatted documents end with a single newline.',
    type: 'boolean',
    section: 'General',
  },
  {
    key: 'json.sortKeys',
    label: 'Sort Keys',
    description: 'Sort object keys alphabetically. Off by default to preserve key order.',
    type: 'boolean',
    section: 'JSON',
  },
  {
    key: 'json.indentSize',
    label: 'Indent Size',
    description: 'Indentation size used specifically for JSON formatting.',
    type: 'number',
    section: 'JSON',
    min: 1,
    max: 16,
  },
  {
    key: 'sql.dialect',
    label: 'Dialect',
    description: 'SQL dialect used when formatting SQL documents.',
    type: 'select',
    section: 'SQL',
    options: [
      { label: 'Standard SQL', value: 'sql' },
      { label: 'MySQL', value: 'mysql' },
      { label: 'PostgreSQL', value: 'postgresql' },
      { label: 'SQLite', value: 'sqlite' },
      { label: 'T-SQL (SQL Server)', value: 'tsql' },
    ],
  },
  {
    key: 'sql.keywordCase',
    label: 'Keyword Case',
    description: 'Casing applied to SQL keywords such as SELECT and FROM.',
    type: 'select',
    section: 'SQL',
    options: [
      { label: 'Preserve', value: 'preserve' },
      { label: 'Upper', value: 'upper' },
      { label: 'Lower', value: 'lower' },
    ],
  },
  {
    key: 'sql.indentSize',
    label: 'Indent Size',
    description: 'Indentation size used specifically for SQL formatting.',
    type: 'number',
    section: 'SQL',
    min: 1,
    max: 16,
  },
] as const;

export const SETTINGS_SECTIONS: readonly SettingSection[] = ['General', 'JSON', 'SQL'];

export function findSettingField(key: string): SettingField | undefined {
  return SETTINGS_SCHEMA.find((field) => field.key === key);
}

/**
 * Validates and coerces a raw value from the webview against its field's
 * declared type before it is ever written back to VS Code configuration,
 * so a malformed webview message can't corrupt settings.
 */
export function coerceSettingValue(field: SettingField, rawValue: unknown): string | number | boolean | undefined {
  switch (field.type) {
    case 'boolean':
      return typeof rawValue === 'boolean' ? rawValue : undefined;
    case 'number': {
      const value = typeof rawValue === 'number' ? rawValue : Number(rawValue);
      if (!Number.isFinite(value)) {
        return undefined;
      }
      if (field.min !== undefined && value < field.min) {
        return undefined;
      }
      if (field.max !== undefined && value > field.max) {
        return undefined;
      }
      return value;
    }
    case 'select': {
      const allowed = field.options?.map((option) => option.value) ?? [];
      return typeof rawValue === 'string' && allowed.includes(rawValue) ? rawValue : undefined;
    }
    default:
      return undefined;
  }
}
