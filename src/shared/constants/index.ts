import type { FormatOptions } from '../types';

export const EXTENSION_ID = 'data-formatter';
export const CONFIG_SECTION = 'dataFormatter';

export const DEFAULT_FORMAT_OPTIONS: FormatOptions = {
  indentStyle: 'space',
  indentSize: 2,
  maxLineWidth: 80,
  trimTrailingWhitespace: true,
  insertFinalNewline: true,
  json: {
    sortKeys: false,
    indentSize: 2,
  },
  sql: {
    dialect: 'sql',
    keywordCase: 'upper',
    indentSize: 2,
  },
};

/**
 * Language support matrix for this release. Keep in sync with docs/LANGUAGE_SUPPORT.md.
 */
export const SUPPORTED_LANGUAGES = [
  'json',
  'jsonc',
  'yaml',
  'sql',
  'javascript',
  'javascriptreact',
  'typescript',
  'typescriptreact',
  'html',
  'css',
  'scss',
  'less',
  'markdown',
] as const;
