# KKB

Split a Philippine restaurant bill fairly, including shared dishes, VAT, service charge, and Senior/PWD discounts.

See [docs/PLAN.md](docs/PLAN.md) for the full plan. Phases 1 to 4 are in place: setup, the calculation engine (`src/lib/calc`), saving an unfinished bill (`src/store`), and entering a bill. The summary, receipt card, and payment screens are still placeholders.

## Develop

Requires Node 22.13+, 24.3+, or 26+ (not 25).

```sh
npm install
npm start        # dev server
npm run check    # type check, lint, and tests
```
