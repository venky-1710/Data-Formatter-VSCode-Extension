# Changelog

All notable changes to this project are documented in this file.

## [0.1.0] - Unreleased

### Added
- Modular formatter architecture: `FormatterProvider` interface, `FormatterRegistry`,
  `FormatterManager`.
- JSON/JSONC formatting: pretty-print, minify, configurable indentation, optional key
  sorting, JSONC comment handling, structured syntax error reporting.
- SQL formatting with dialect selection (Standard SQL, MySQL, PostgreSQL, SQLite, T-SQL)
  via `sql-formatter`, with configurable keyword case and indentation.
- Prettier-backed formatting for YAML, JavaScript, TypeScript, JSX/TSX, HTML, CSS, SCSS,
  LESS, and Markdown.
- Native `DocumentFormattingEditProvider` / `DocumentRangeFormattingEditProvider`
  integration, format-on-save, and a formatter-selection command.
- Typed, centralized configuration service backed by the VS Code Configuration API.
- Commands: Format Document, Format Selection, Beautify JSON, Minify JSON, Format SQL,
  Select SQL Dialect, Choose Formatter, Check Formatter Availability, Open Settings.
- Unit test suite covering the registry, manager, and all three built-in providers.
- VS Code Extension Test API integration suite (`test/integration`): verifies
  activation, command registration, real document/selection/SQL formatting through
  the live editor, and format-on-save behavior in an actual VS Code instance.
- Settings Dashboard: a React + TypeScript webview panel (`Data Formatter: Open
  Settings Dashboard`) covering every `dataFormatter.*` setting, grouped into
  General/JSON/SQL sections, with two-way sync against live VS Code configuration,
  a "Reset to Defaults" action, and a declarative, dependency-free settings schema
  shared between the extension host and the webview bundle (unit tested).
- Formatter Playground: a React + TypeScript webview panel (`Data Formatter: Open
  Formatter Playground`) — a two-pane "try it now" screen where the user picks a
  language, types or pastes code, and formats it through the real
  `FormatterManager` without opening a file. Shows formatting errors inline instead
  of a generic failure.
- Activity Bar sidebar icon with a quick-access panel linking to the Playground and
  the Settings Dashboard.

### Removed
- `Data Formatter: Choose Formatter` and `Data Formatter: Check Formatter
  Availability` commands — redundant now that the Playground shows formatting
  errors directly and there is only one built-in provider per language.
  `dataFormatter.formatterPriority` is still honored if set manually.
- `Data Formatter: Open Settings` (the native VS Code Settings UI shortcut) —
  superseded by the Settings Dashboard.

### Fixed
- esbuild could not translate a bundled dependency's `import.meta.url` reference into
  the CommonJS output format, which crashed the extension on activation in a real VS
  Code host (silent in unit tests, since those exercise the TypeScript source
  directly rather than the bundle). Added an `import.meta.url` shim in
  `esbuild.config.js`. Caught by the new integration suite.

### Known limitations
- Python, Java, C, C++, C#, Go, Rust, PHP formatting are not yet implemented (see
  `docs/LANGUAGE_SUPPORT.md`).
- TOML, CSV, and non-HTML XML are not yet implemented.
- Oracle SQL / PL-SQL is not supported by the underlying `sql-formatter` dependency.
