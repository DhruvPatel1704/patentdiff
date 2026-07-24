# PatentDiff - Claim Comparison Viewer
Full-stack tool that compares two patent claims and highlights semantic overlap element by element.

## Stack (do not deviate)
- Backend: FastAPI (Python 3.11), sentence-transformers (all-MiniLM-L6-v2)
- DB: PostgreSQL + pgvector, cosine distance via <=> operator
- Frontend: Next.js App Router + React, plain CSS or Tailwind
- Docker: docker-compose for postgres + backend; frontend runs via npm dev

## Rules
- Build in phases. Do not scaffold everything at once.
- After each phase, stop and let me run and read the code before continuing.
- Explain any React concept the first time it appears in a one-line comment.
- Keep endpoints REST, validate input, handle errors.

## Data model
- A patent claim is split into "elements" by semicolons and newlines.
- Each element gets an embedding. Similarity = cosine between A-elements and B-elements.
