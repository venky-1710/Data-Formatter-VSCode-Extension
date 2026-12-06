import { FormatterError, type FormatterErrorCode } from '../shared/types';

export function makeError(
  code: FormatterErrorCode,
  message: string,
  details?: unknown,
): FormatterError {
  return new FormatterError(message, code, details);
}

export function toFormatterError(error: unknown): FormatterError {
  if (error instanceof FormatterError) {
    return error;
  }
  const message = error instanceof Error ? error.message : String(error);
  return makeError('unknown', message, error);
}
