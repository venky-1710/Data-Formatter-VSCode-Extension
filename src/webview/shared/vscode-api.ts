interface VsCodeApi<TMessage> {
  postMessage(message: TMessage): void;
}

declare function acquireVsCodeApi<TMessage>(): VsCodeApi<TMessage>;

/**
 * Thin, generically-typed wrapper around the webview's `acquireVsCodeApi()`.
 * Each webview entry point (settings, playground) calls this once with its
 * own message-pair types, since `acquireVsCodeApi()` itself may only be
 * invoked a single time per webview context.
 */
export function createHostBridge<THostToWebview, TWebviewToHost>() {
  const vscodeApi = acquireVsCodeApi<TWebviewToHost>();

  return {
    postToHost(message: TWebviewToHost): void {
      vscodeApi.postMessage(message);
    },
    onMessageFromHost(handler: (message: THostToWebview) => void): () => void {
      const listener = (event: MessageEvent<THostToWebview>) => handler(event.data);
      window.addEventListener('message', listener);
      return () => window.removeEventListener('message', listener);
    },
  };
}
