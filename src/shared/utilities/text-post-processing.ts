import type { FormatOptions } from '../types';

/**
 * Applies the cross-formatter whitespace rules (trim trailing whitespace,
 * final newline) that every provider should honor regardless of which
 * underlying engine produced the text.
 */
export function applyTextPostProcessing(text: string, options: FormatOptions): string {
  let result = text;

  if (options.trimTrailingWhitespace) {
    result = result
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/u, ''))
      .join('\n');
  }

  if (options.insertFinalNewline) {
    result = result.replace(/\n*$/u, '\n');
  }

  return result;
}
