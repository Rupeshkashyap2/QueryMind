# QueryMind Architecture

## Flow
Question -> schema -> LLM writes SQL -> validate -> user reviews
-> validate again -> execute read-only -> table, chart, insights

## Parts
- Frontend: React + Vite
- Backend: FastAPI
- AI service: configurable LLM provider
- App database (querymind_app): history, connections
- Target database (shop_demo): e-commerce data

## Security rules
- Only SELECT queries, checked with a SQL parser
- Read-only database role, row limit, timeout

## MVP
Connect PostgreSQL, generate and run SQL, charts, insights,
history, CSV export, follow-up questions
