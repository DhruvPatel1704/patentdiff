import re
import uuid

import psycopg
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer

from db import get_connection

app = FastAPI(title="PatentDiff API")

# The Next.js dev server runs on a different origin, so the browser needs
# an explicit CORS allowlist before it will let fetch() calls through.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

# Loaded once at startup so each request reuses the same model in memory.
model = SentenceTransformer("all-MiniLM-L6-v2")

INSERT_ELEMENT_SQL = """
    INSERT INTO elements (compare_id, side, text, embedding)
    VALUES (%s, %s, %s, %s)
"""

# pgvector's <=> operator returns cosine distance (1 - cosine similarity),
# so a smaller distance means a closer match; we convert back to similarity below.
NEAREST_B_ELEMENT_SQL = """
    SELECT text, embedding <=> %(query_vector)s AS distance
    FROM elements
    WHERE compare_id = %(compare_id)s AND side = 'b'
    ORDER BY embedding <=> %(query_vector)s
    LIMIT 1
"""


class CompareRequest(BaseModel):
    claim_a: str = Field(..., min_length=1)
    claim_b: str = Field(..., min_length=1)


class MatchResult(BaseModel):
    element_a: str
    best_match_b: str
    score: float


class CompareResponse(BaseModel):
    matches: list[MatchResult]


def split_into_elements(claim: str) -> list[str]:
    parts = re.split(r"[;\n]+", claim)
    return [p.strip() for p in parts if p.strip()]


@app.post("/compare", response_model=CompareResponse)
def compare(request: CompareRequest) -> CompareResponse:
    elements_a = split_into_elements(request.claim_a)
    elements_b = split_into_elements(request.claim_b)

    if not elements_a or not elements_b:
        raise HTTPException(
            status_code=400,
            detail="Both claim_a and claim_b must contain at least one element",
        )

    embeddings_a = model.encode(elements_a)
    embeddings_b = model.encode(elements_b)

    compare_id = uuid.uuid4()

    try:
        with get_connection() as conn:
            with conn.cursor() as cur:
                for text, embedding in zip(elements_a, embeddings_a):
                    cur.execute(INSERT_ELEMENT_SQL, (compare_id, "a", text, embedding))
                for text, embedding in zip(elements_b, embeddings_b):
                    cur.execute(INSERT_ELEMENT_SQL, (compare_id, "b", text, embedding))

                matches = []
                for text_a, embedding_a in zip(elements_a, embeddings_a):
                    cur.execute(
                        NEAREST_B_ELEMENT_SQL,
                        {"query_vector": embedding_a, "compare_id": compare_id},
                    )
                    best_match_b, distance = cur.fetchone()
                    matches.append(
                        MatchResult(
                            element_a=text_a,
                            best_match_b=best_match_b,
                            score=round(1 - distance, 4),
                        )
                    )
            conn.commit()
    except psycopg.Error as exc:
        raise HTTPException(status_code=503, detail="Database error") from exc

    return CompareResponse(matches=matches)
