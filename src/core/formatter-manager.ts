import type { FormatRequest, FormatResult } from '../shared/types';
import { makeError } from './formatter-errors';
import type { FormatterRegistry } from './formatter-registry';

/**
 * Thin orchestration layer in front of the registry: resolves the right
 * provider for a request and runs it, translating "no provider" into a
 * structured FormatResult instead of throwing.
 */
export class FormatterManager {
  constructor(
    private readonly registry: FormatterRegistry,
    private readonly getPriorityOrder: () => readonly string[],
  ) {}

  async checkAvailability(languageId: string): Promise<Record<string, boolean>> {
    const providers = this.registry.getProvidersForLanguage(languageId);
    const result: Record<string, boolean> = {};
    for (const provider of providers) {
      result[provider.id] = await provider.isAvailable();
    }
    return result;
  }

  async format(request: FormatRequest): Promise<FormatResult> {
    const provider = this.registry.resolveProvider(request.languageId, this.getPriorityOrder());
    if (!provider) {
      return {
        ok: false,
        error: makeError(
          'unsupported_language',
          `No formatter is registered for language "${request.languageId}".`,
        ),
      };
    }

    const available = await provider.isAvailable();
    if (!available) {
      return {
        ok: false,
        error: makeError(
          'provider_unavailable',
          `Formatter provider "${provider.displayName}" is not currently available.`,
        ),
      };
    }

    try {
      return await provider.format(request);
    } catch (error) {
      return {
        ok: false,
        error: makeError('unknown', error instanceof Error ? error.message : String(error), error),
      };
    }
  }
}
