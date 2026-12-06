import { useEffect, useMemo, useState } from 'react';
import { SETTINGS_SECTIONS, type SettingField, type SettingSection } from '../../shared/webview/settings-schema';
import type { HostToWebviewMessage, SettingsValues, WebviewToHostMessage } from '../../shared/webview/messages';
import { createHostBridge } from '../shared/vscode-api';

const { postToHost, onMessageFromHost } = createHostBridge<HostToWebviewMessage, WebviewToHostMessage>();

export function App(): JSX.Element {
  const [schema, setSchema] = useState<readonly SettingField[]>([]);
  const [values, setValues] = useState<SettingsValues>({});
  const [savedKey, setSavedKey] = useState<string | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onMessageFromHost((message) => {
      if (message.type === 'init') {
        setSchema(message.schema);
        setValues(message.values);
      } else if (message.type === 'valuesChanged') {
        setValues(message.values);
      }
    });
    postToHost({ type: 'ready' });
    return unsubscribe;
  }, []);

  const bySection = useMemo(() => {
    const map = new Map<SettingSection, SettingField[]>();
    for (const field of schema) {
      const list = map.get(field.section) ?? [];
      list.push(field);
      map.set(field.section, list);
    }
    return map;
  }, [schema]);

  const updateSetting = (key: string, value: string | number | boolean) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    postToHost({ type: 'updateSetting', key, value });
    setSavedKey(key);
    window.setTimeout(() => setSavedKey((current) => (current === key ? undefined : current)), 1200);
  };

  const resetDefaults = () => {
    postToHost({ type: 'resetDefaults' });
  };

  if (schema.length === 0) {
    return <div className="loading">Loading settings…</div>;
  }

  return (
    <main>
      <header>
        <div className="title-row">
          <span className="icon" aria-hidden="true">
            ⚙
          </span>
          <h1>Data Formatter Settings</h1>
        </div>
        <p className="subtitle">Changes apply immediately — no need to save or restart.</p>
        <button type="button" className="reset-button" onClick={resetDefaults}>
          Reset to Defaults
        </button>
      </header>

      {SETTINGS_SECTIONS.map((section) => {
        const fields = bySection.get(section);
        if (!fields || fields.length === 0) {
          return null;
        }
        return (
          <section key={section} className="settings-section">
            <h2>{section}</h2>
            <div className="fields">
              {fields.map((field) => (
                <SettingRow
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={updateSetting}
                  justSaved={savedKey === field.key}
                />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

interface SettingRowProps {
  readonly field: SettingField;
  readonly value: string | number | boolean | undefined;
  readonly onChange: (key: string, value: string | number | boolean) => void;
  readonly justSaved: boolean;
}

function SettingRow({ field, value, onChange, justSaved }: SettingRowProps): JSX.Element {
  return (
    <div className="field-row" data-testid={`field-${field.key}`}>
      <div className="field-label">
        <label htmlFor={field.key}>{field.label}</label>
        <p className="field-description">{field.description}</p>
      </div>
      <div className="field-control">
        {field.type === 'boolean' && (
          <input
            id={field.key}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(field.key, event.target.checked)}
          />
        )}
        {field.type === 'number' && (
          <input
            id={field.key}
            type="number"
            min={field.min}
            max={field.max}
            value={typeof value === 'number' ? value : ''}
            onChange={(event) => onChange(field.key, Number(event.target.value))}
          />
        )}
        {field.type === 'select' && (
          <select
            id={field.key}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => onChange(field.key, event.target.value)}
          >
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
        <span className={`saved-badge${justSaved ? ' visible' : ''}`} aria-live="polite">
          Saved
        </span>
      </div>
    </div>
  );
}
