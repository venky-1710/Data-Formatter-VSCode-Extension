export interface FormatRequest {
  readonly languageId: string;
  readonly text: string;
  readonly filePath?: string;
  readonly options: FormatOptions;
}

export interface FormatOptions {
  readonly indentStyle: 'space' | 'tab';
  readonly indentSize: number;
  readonly maxLineWidth: number;
  readonly trimTrailingWhitespace: boolean;
  readonly insertFinalNewline: boolean;
  readonly json: {
    readonly sortKeys: boolean;
    readonly indentSize: number;
  };
  readonly sql: {
    readonly dialect: SqlDialect;
    readonly keywordCase: 'preserve' | 'upper' | 'lower';
    readonly indentSize: number;
  };
}

export type SqlDialect = 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'tsql';

export interface FormatSuccess {
  readonly ok: true;
  readonly text: string;
}

export interface FormatFailure {
  readonly ok: false;
  readonly error: FormatterError;
}

export type FormatResult = FormatSuccess | FormatFailure;

export class FormatterError extends Error {
  constructor(
    message: string,
    public readonly code: FormatterErrorCode,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'FormatterError';
  }
}

export type FormatterErrorCode =
  | 'invalid_syntax'
  | 'unsupported_language'
  | 'provider_unavailable'
  | 'dependency_missing'
  | 'cancelled'
  | 'unknown';

export interface FormatterProvider {
  readonly id: string;
  readonly displayName: string;
  readonly languages: readonly string[];
  readonly priority: number;
  isAvailable(): Promise<boolean>;
  format(request: FormatRequest): Promise<FormatResult>;
}
