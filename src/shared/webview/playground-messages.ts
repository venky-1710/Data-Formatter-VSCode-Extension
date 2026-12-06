import type { LanguageOption } from './language-options';

export type PlaygroundHostToWebviewMessage =
  | { readonly type: 'init'; readonly languages: readonly LanguageOption[]; readonly defaultLanguage: string }
  | { readonly type: 'formatResult'; readonly requestId: number; readonly ok: true; readonly text: string }
  | { readonly type: 'formatResult'; readonly requestId: number; readonly ok: false; readonly error: string };

export type PlaygroundWebviewToHostMessage =
  | { readonly type: 'ready' }
  | { readonly type: 'format'; readonly requestId: number; readonly languageId: string; readonly text: string };
