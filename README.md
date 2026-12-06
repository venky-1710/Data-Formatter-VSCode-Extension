# Data Formatter – JSON, SQL & Code Beautifier

A unified formatting and beautification extension for Visual Studio Code: JSON, SQL
(with dialect support), YAML, JavaScript/TypeScript, HTML/CSS/SCSS/LESS, and Markdown
through a single, consistent experience.

All formatting runs locally. No source code is sent anywhere.

## Features

- **Format Document / Format Selection** — native VS Code formatting integration
  (`DocumentFormattingEditProvider` / `DocumentRangeFormattingEditProvider`), so Data
  Formatter can be set as the default formatter per language and works with
  "Format on Save".
- **JSON**: pretty-print, minify, configurable indentation (spaces/tabs), optional key
  sorting (key order preserved by default), JSONC (comments) support, clear syntax
  error messages, original content is never touched on failure.
- **SQL**: dialect-aware formatting (Standard SQL, MySQL, PostgreSQL, SQLite, T-SQL)
  with configurable keyword case and indentation.
- **YAML, JavaScript, TypeScript, JSX/TSX, HTML, CSS, SCSS, LESS, Markdown** via
  Prettier.
- **Format on save** and per-language/workspace configuration.
- **Activity Bar sidebar icon** — one-click access to the Playground and the Settings
  Dashboard without opening the Command Palette.
- **Settings Dashboard** — a React-based webview panel (`Data Formatter: Open Settings
  Dashboard`) for editing every Data Formatter setting from one screen, instead of
  VS Code's generic Settings UI. Changes apply immediately and the panel stays in
  sync if settings change elsewhere.
- **Formatter Playground** — a React-based webview panel (`Data Formatter: Open
  Formatter Playground`) for formatting code directly in a UI screen: pick a
  language, paste or type code into the input pane, click Format, and see the
  result in the output pane — no file required. Runs through the exact same
  formatting pipeline as the editor commands.

See [docs/LANGUAGE_SUPPORT.md](docs/LANGUAGE_SUPPORT.md) for the full, honest support
matrix — a language is listed as supported only once it has an integrated, tested
formatter.

## Commands

| Command | Description |
|---|---|
| `Data Formatter: Format Document` | Formats the active document |
| `Data Formatter: Format Selection` | Formats the current selection |
| `Data Formatter: Beautify JSON` | Pretty-prints the active JSON document |
| `Data Formatter: Minify JSON` | Minifies the active JSON document |
| `Data Formatter: Format SQL` | Formats the active SQL document |
| `Data Formatter: Select SQL Dialect` | Choose the SQL dialect used for formatting |
| `Data Formatter: Open Settings Dashboard` | Opens the React-based Settings Dashboard panel |
| `Data Formatter: Open Formatter Playground` | Opens the React-based Formatter Playground (paste code, pick a language, format it) |

The Data Formatter icon in the Activity Bar opens a quick-access sidebar panel with
one-click shortcuts to the Playground and the Settings Dashboard.

A provider for a given language is chosen by `dataFormatter.formatterPriority` (an
ordered list of provider ids) in settings, falling back to provider priority if unset —
there's currently only one built-in provider per language, so this only matters if you
register additional providers of your own.

## Setting Data Formatter as your default formatter

Open Settings → search for `editor.defaultFormatter` → set it to `data-formatter.data-formatter`
for the language you want (per-language via a language-specific settings block), for example:

```json
"[json]": {
  "editor.defaultFormatter": "data-formatter.data-formatter"
}
```

## Configuration reference

| Setting | Default | Description |
|---|---|---|
| `dataFormatter.formatOnSave` | `false` | Format supported documents on save |
| `dataFormatter.indentStyle` | `space` | `space` or `tab` |
| `dataFormatter.indentSize` | `2` | Spaces per indent level |
| `dataFormatter.maxLineWidth` | `80` | Preferred print width where supported |
| `dataFormatter.trimTrailingWhitespace` | `true` | |
| `dataFormatter.insertFinalNewline` | `true` | |
| `dataFormatter.enableNotifications` | `true` | Show success/error notifications |
| `dataFormatter.formatterPriority` | `[]` | Ordered provider ids preferred when several match a language |
| `dataFormatter.json.sortKeys` | `false` | Sort JSON object keys alphabetically |
| `dataFormatter.json.indentSize` | `2` | JSON-specific indent size |
| `dataFormatter.sql.dialect` | `sql` | `sql`, `mysql`, `postgresql`, `sqlite`, `tsql` |
| `dataFormatter.sql.keywordCase` | `upper` | `preserve`, `upper`, `lower` |
| `dataFormatter.sql.indentSize` | `2` | SQL-specific indent size |

## Installation

Install from a packaged VSIX: `Extensions` view → `...` menu → `Install from VSIX...`.

## Development

```bash
npm install
npm run build       # bundle with esbuild
npm run compile      # type-check only
npm run lint          # ESLint
npm run test:unit        # Vitest unit tests
npm run test:integration # VS Code Extension Test API tests (launches a real VS Code instance)
npm run package          # produce a .vsix with vsce
```

## Security and privacy

- All formatting runs in-process, locally.
- No telemetry, no network requests, no source code leaves the machine.
- No secrets or credentials are required to use the extension.

## License

MIT — see [LICENSE](LICENSE).
