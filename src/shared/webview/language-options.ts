import { SUPPORTED_LANGUAGES } from '../constants';

export interface LanguageOption {
  readonly id: string;
  readonly label: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
  json: 'JSON',
  jsonc: 'JSONC',
  yaml: 'YAML',
  sql: 'SQL',
  javascript: 'JavaScript',
  javascriptreact: 'JavaScript (JSX)',
  typescript: 'TypeScript',
  typescriptreact: 'TypeScript (TSX)',
  html: 'HTML',
  css: 'CSS',
  scss: 'SCSS',
  less: 'LESS',
  markdown: 'Markdown',
};

/**
 * The dropdown options for the Formatter Playground, derived from the
 * single source of truth for supported languages so the list can never
 * drift out of sync with what providers actually exist.
 */
export function buildLanguageOptions(): readonly LanguageOption[] {
  return SUPPORTED_LANGUAGES.map((id) => ({
    id,
    label: LANGUAGE_LABELS[id] ?? id,
  }));
}
