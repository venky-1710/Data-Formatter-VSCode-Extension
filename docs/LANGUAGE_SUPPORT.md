# Language Support Matrix

Status as of this release. A language is only listed as supported once its formatter
has been integrated and covered by tests in `test/unit`.

| Language / format   | Status      | Engine              | Notes |
|----------------------|-------------|----------------------|-------|
| JSON                  | Supported   | Built-in             | Pretty-print, minify, key sort, JSONC-tolerant |
| JSONC                 | Supported   | Built-in             | Comments stripped before parsing, preserved semantics only |
| SQL (standard)        | Supported   | `sql-formatter`      | Keyword case, indentation |
| MySQL                 | Supported   | `sql-formatter`      | |
| PostgreSQL            | Supported   | `sql-formatter`      | |
| SQLite                | Supported   | `sql-formatter`      | |
| T-SQL (SQL Server)    | Supported   | `sql-formatter`      | |
| Oracle SQL / PL-SQL   | Not supported | —                  | Not provided by `sql-formatter`; would require a separate dialect library |
| YAML                  | Supported   | Prettier             | |
| JavaScript / JSX      | Supported   | Prettier (`babel`)   | |
| TypeScript / TSX      | Supported   | Prettier             | |
| HTML                  | Supported   | Prettier             | |
| CSS / SCSS / LESS     | Supported   | Prettier             | |
| Markdown              | Supported   | Prettier             | |
| TOML                  | Planned     | —                    | Not yet integrated |
| CSV                   | Planned     | —                    | Not yet integrated |
| XML (non-HTML)        | Planned     | —                    | Not yet integrated (Prettier has no built-in XML parser) |
| Python                | Planned     | Ruff / Black (external) | Requires an external interpreter/executable; not integrated in this release |
| Java, C, C++, C#      | Planned     | External formatter executables | Not integrated in this release |
| Go                    | Planned     | `gofmt` (external)   | Not integrated in this release |
| Rust                  | Planned     | `rustfmt` (external) | Not integrated in this release |
| PHP                   | Planned     | External formatter    | Not integrated in this release |

## Adding a new provider

1. Implement `FormatterProvider` (`src/shared/types/index.ts`) in `src/formatters/<name>/`.
2. Register it in `src/core/create-default-registry.ts`.
3. Add unit tests under `test/unit/`.
4. Update this matrix.

No other core file needs to change — the registry and manager are provider-agnostic.
