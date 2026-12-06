import { FormatterRegistry } from './formatter-registry';
import { JsonFormatterProvider } from '../formatters/json/json-formatter';
import { PrettierFormatterProvider } from '../formatters/prettier/prettier-formatter-provider';
import { SqlFormatterProvider } from '../formatters/sql/sql-formatter-provider';

/**
 * Builds a registry pre-populated with every built-in provider. Adding a new
 * provider means creating a class and registering it here — no other core
 * code needs to change.
 */
export function createDefaultRegistry(): FormatterRegistry {
  const registry = new FormatterRegistry();
  registry.register(new JsonFormatterProvider());
  registry.register(new SqlFormatterProvider());
  registry.register(new PrettierFormatterProvider());
  return registry;
}
