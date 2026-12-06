import * as prettier from 'prettier';
import type { FormatRequest, FormatResult, FormatterProvider } from '../../shared/types';
import { makeError } from '../../core/formatter-errors';
import { applyTextPostProcessing } from '../../shared/utilities/text-post-processing';

const LANGUAGE_TO_PARSER: Record<string, string> = {
  javascript: 'babel',
  javascriptreact: 'babel',
  typescript: 'typescript',
  typescriptreact: 'typescript',
  html: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  yaml: 'yaml',
  markdown: 'markdown',
};

/**
 * Wraps Prettier for every language it natively understands. One provider
 * handles all of them because Prettier's own parser selection already does
 * the per-language work; this class only adapts our FormatRequest/Result
 * shape and maps our configuration into Prettier's options.
 */
export class PrettierFormatterProvider implements FormatterProvider {
  readonly id = 'builtin.prettier';
  readonly displayName = 'Data Formatter (Prettier)';
  readonly languages = Object.keys(LANGUAGE_TO_PARSER);
  readonly priority = 90;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async format(request: FormatRequest): Promise<FormatResult> {
    const parser = LANGUAGE_TO_PARSER[request.languageId];
    if (!parser) {
      return {
        ok: false,
        error: makeError('unsupported_language', `Prettier has no parser mapped for "${request.languageId}".`),
      };
    }

    try {
      const formatted = await prettier.format(request.text, {
        parser,
        tabWidth: request.options.indentSize,
        useTabs: request.options.indentStyle === 'tab',
        printWidth: request.options.maxLineWidth,
      });
      return { ok: true, text: applyTextPostProcessing(formatted, request.options) };
    } catch (error) {
      return {
        ok: false,
        error: makeError(
          'invalid_syntax',
          `Prettier could not format this document: ${error instanceof Error ? error.message : String(error)}`,
          error,
        ),
      };
    }
  }
}
