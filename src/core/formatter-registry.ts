import type { FormatterProvider } from '../shared/types';

/**
 * Holds every registered formatter provider and resolves, per language, which
 * one should run. Multiple providers may claim the same language; resolution
 * order is: explicit user priority list, then provider.priority (higher
 * first), then registration order.
 */
export class FormatterRegistry {
  private readonly providers = new Map<string, FormatterProvider>();

  register(provider: FormatterProvider): void {
    if (this.providers.has(provider.id)) {
      throw new Error(`A formatter provider with id "${provider.id}" is already registered.`);
    }
    this.providers.set(provider.id, provider);
  }

  unregister(id: string): void {
    this.providers.delete(id);
  }

  getProvider(id: string): FormatterProvider | undefined {
    return this.providers.get(id);
  }

  getAllProviders(): readonly FormatterProvider[] {
    return Array.from(this.providers.values());
  }

  getProvidersForLanguage(languageId: string): readonly FormatterProvider[] {
    return this.getAllProviders()
      .filter((provider) => provider.languages.includes(languageId))
      .sort((a, b) => b.priority - a.priority);
  }

  /**
   * Resolves the provider that should handle a given language, honoring the
   * user's formatterPriority list (an ordered list of provider ids) when one
   * applies to this language.
   */
  resolveProvider(languageId: string, priorityOrder: readonly string[] = []): FormatterProvider | undefined {
    const candidates = this.getProvidersForLanguage(languageId);
    if (candidates.length === 0) {
      return undefined;
    }
    for (const preferredId of priorityOrder) {
      const match = candidates.find((candidate) => candidate.id === preferredId);
      if (match) {
        return match;
      }
    }
    return candidates[0];
  }

  isLanguageSupported(languageId: string): boolean {
    return this.getProvidersForLanguage(languageId).length > 0;
  }
}
