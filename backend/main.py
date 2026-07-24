import re

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer, util

app = FastAPI(title="PatentDiff API")

# Loaded once at startup so each request reuses the same model in memory.
model = SentenceTransformer("all-MiniLM-L6-v2")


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

    embeddings_a = model.encode(elements_a, convert_to_tensor=True)
    embeddings_b = model.encode(elements_b, convert_to_tensor=True)

    similarity_matrix = util.cos_sim(embeddings_a, embeddings_b)

    matches = []
    for i, element_a in enumerate(elements_a):
        row = similarity_matrix[i]
        best_j = int(row.argmax())
        matches.append(
            MatchResult(
                element_a=element_a,
                best_match_b=elements_b[best_j],
                score=round(float(row[best_j]), 4),
            )
        )

    return CompareResponse(matches=matches)
