# AskQuery: Text-to-SQL Data Analyst Agent

Ask a question in plain English and get the SQL, a short explanation and the result table.

## Architecture

```mermaid
flowchart TD
  A[Dashboard /dashboard] -->|question| B[API /api/ask]
  B --> C[Read schema and known values]
  C --> D[Gemini writes SQL]
  D --> E{Safety check}
  E -->|blocked| A
  E -->|allowed| F[(Neon Postgres, read-only user)]
  F -->|SQL error, up to 3 retries| D
  F -->|rows| A
```

## Safety
- Only a single SELECT or WITH query is accepted
- Results are limited to 100 rows
- The database user can only read, with a 5 second timeout

## Evaluation
30 questions with reference SQL. Result values are compared, not SQL text; extra columns are allowed.

| Version | Score |
|---|---|
| Schema only | 29/30 |
| Schema + known column values | 30/30 |

The fix was made after looking at the failed question, on a small demo database, so treat the score as optimistic.

## Tech stack
Next.js, TypeScript, Tailwind CSS, Neon Postgres, Gemini API

## Run locally
1. `npm install`
2. In the Neon SQL Editor, run `db/schema.sql`, `db/seed.sql`, then `db/readonly.sql` (set your own password there)
3. Copy `.env.example` to `.env.local` and fill in the values
4. `npm run dev`, then open http://localhost:3000/dashboard
5. Evaluation (with the app running): `node eval/eval.mjs`
