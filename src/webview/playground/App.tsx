import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageOption } from '../../shared/webview/language-options';
import type { PlaygroundHostToWebviewMessage, PlaygroundWebviewToHostMessage } from '../../shared/webview/playground-messages';
import { createHostBridge } from '../shared/vscode-api';

const { postToHost, onMessageFromHost } = createHostBridge<PlaygroundHostToWebviewMessage, PlaygroundWebviewToHostMessage>();

const SAMPLE_BY_LANGUAGE: Record<string, string> = {
  json: '{"name":"data-formatter","active":true,"tags":["json","sql"]}',
  sql: 'select id,name from users where active=1 order by name',
  yaml: 'name: data-formatter\nactive: true',
  javascript: 'function add(a,b){return a+b}',
  typescript: 'function add(a:number,b:number):number{return a+b}',
  html: '<div class="a"><p>Hello</p></div>',
  css: '.a{color:red;margin:0}',
};

export function App(): JSX.Element {
  const [languages, setLanguages] = useState<readonly LanguageOption[]>([]);
  const [languageId, setLanguageId] = useState('json');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [isFormatting, setIsFormatting] = useState(false);
  const requestIdRef = useRef(0);
  const pendingRequestId = useRef<number | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onMessageFromHost((message) => {
      if (message.type === 'init') {
        setLanguages(message.languages);
        setLanguageId(message.defaultLanguage);
        setInput(SAMPLE_BY_LANGUAGE[message.defaultLanguage] ?? '');
      } else if (message.type === 'formatResult' && message.requestId === pendingRequestId.current) {
        setIsFormatting(false);
        if (message.ok) {
          setOutput(message.text);
          setError(undefined);
        } else {
          setOutput('');
          setError(message.error);
        }
      }
    });
    postToHost({ type: 'ready' });
    return unsubscribe;
  }, []);

  const runFormat = useCallback(() => {
    const requestId = ++requestIdRef.current;
    pendingRequestId.current = requestId;
    setIsFormatting(true);
    setError(undefined);
    postToHost({ type: 'format', requestId, languageId, text: input });
  }, [languageId, input]);

  const loadSample = () => {
    setInput(SAMPLE_BY_LANGUAGE[languageId] ?? '');
    setOutput('');
    setError(undefined);
  };

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // Clipboard access can be unavailable in some webview contexts; silently ignored,
      // the user can still select-and-copy the text manually.
    }
  };

  if (languages.length === 0) {
    return <div className="loading">Loading playground…</div>;
  }

  return (
    <main>
      <header>
        <div className="title-row">
          <span className="icon" aria-hidden="true">
            ▶
          </span>
          <h1>Data Formatter Playground</h1>
        </div>
        <p className="subtitle">Paste or type code, pick a language, and format it instantly — no file required.</p>
      </header>

      <div className="toolbar">
        <label htmlFor="language-select">Language</label>
        <select id="language-select" value={languageId} onChange={(event) => setLanguageId(event.target.value)}>
          {languages.map((language) => (
            <option key={language.id} value={language.id}>
              {language.label}
            </option>
          ))}
        </select>
        <button type="button" className="secondary-button" onClick={loadSample}>
          Load Sample
        </button>
        <button type="button" className="primary-button" onClick={runFormat} disabled={isFormatting || input.trim() === ''}>
          {isFormatting ? 'Formatting…' : 'Format'}
        </button>
      </div>

      <div className="panes">
        <div className="pane">
          <div className="pane-header">Input</div>
          <textarea
            className="code-area"
            spellCheck={false}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste or type code here…"
          />
        </div>
        <div className="pane">
          <div className="pane-header">
            <span>Output</span>
            {output && (
              <button type="button" className="copy-button" onClick={copyOutput}>
                Copy
              </button>
            )}
          </div>
          {error ? (
            <div className="error-banner" role="alert">
              {error}
            </div>
          ) : (
            <textarea className="code-area" spellCheck={false} value={output} readOnly placeholder="Formatted output will appear here…" />
          )}
        </div>
      </div>
    </main>
  );
}
