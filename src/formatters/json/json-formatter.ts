import type { FormatRequest, FormatResult, FormatterProvider } from '../../shared/types';
import { makeError } from '../../core/formatter-errors';
import { applyTextPostProcessing } from '../../shared/utilities/text-post-processing';

/**
 * Native JSON/JSONC formatter. Avoids a dependency for the most common
 * language this extension handles; parses with a JSONC-tolerant strategy
 * (strips comments before JSON.parse) so `.jsonc` files format too, while
 * data values are never mutated — only whitespace/ordering changes.
 */
export class JsonFormatterProvider implements FormatterProvider {
  readonly id = 'builtin.json';
  readonly displayName = 'Data Formatter (JSON)';
  readonly languages = ['json', 'jsonc'] as const;
  readonly priority = 100;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async format(request: FormatRequest): Promise<FormatResult> {
    const { text, options } = request;
    const indent = options.json.indentSize;

    let parsed: unknown;
    try {
      parsed = parseJsonTolerant(text);
    } catch (error) {
      return {
        ok: false,
        error: makeError(
          'invalid_syntax',
          `Invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
          error,
        ),
      };
    }

    if (options.json.sortKeys) {
      parsed = sortKeysDeep(parsed);
    }

    const indentUnit = options.indentStyle === 'tab' ? '\t' : ' '.repeat(indent);
    const formatted = JSON.stringify(parsed, null, indentUnit);
    const finalText = applyTextPostProcessing(formatted, options);

    return { ok: true, text: finalText };
  }
}

/**
 * Minifies JSON without validating against the full formatting pipeline;
 * exposed separately so the "Minify JSON" command can skip indentation
 * entirely instead of reusing the pretty-print formatter with size 0.
 */
export function minifyJson(text: string): FormatResult {
  try {
    const parsed = parseJsonTolerant(text);
    return { ok: true, text: JSON.stringify(parsed) };
  } catch (error) {
    return {
      ok: false,
      error: makeError(
        'invalid_syntax',
        `Invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
        error,
      ),
    };
  }
}

function parseJsonTolerant(text: string): unknown {
  const withoutComments = stripJsonComments(text);
  return JSON.parse(withoutComments);
}

/**
 * Strips `//` and `/* *\/` comments from JSONC source while leaving string
 * contents untouched, so a `//` inside a quoted value is never treated as a
 * comment start.
 */
function stripJsonComments(input: string): string {
  let result = '';
  let inString = false;
  let inSingleLineComment = false;
  let inMultiLineComment = false;
  let escapeNext = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const next = input[i + 1];

    if (inSingleLineComment) {
      if (char === '\n') {
        inSingleLineComment = false;
        result += char;
      }
      continue;
    }

    if (inMultiLineComment) {
      if (char === '*' && next === '/') {
        inMultiLineComment = false;
        i += 1;
      }
      continue;
    }

    if (inString) {
      result += char;
      if (escapeNext) {
        escapeNext = false;
      } else if (char === '\\') {
        escapeNext = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      result += char;
      continue;
    }

    if (char === '/' && next === '/') {
      inSingleLineComment = true;
      i += 1;
      continue;
    }

    if (char === '/' && next === '*') {
      inMultiLineComment = true;
      i += 1;
      continue;
    }

    result += char;
  }

  return result;
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === 'object') {
    const sortedEntries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => [key, sortKeysDeep(val)] as const);
    return Object.fromEntries(sortedEntries);
  }
  return value;
}
