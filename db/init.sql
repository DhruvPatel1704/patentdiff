CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS elements (
    id SERIAL PRIMARY KEY,
    compare_id UUID NOT NULL,
    side CHAR(1) NOT NULL CHECK (side IN ('a', 'b')),
    text TEXT NOT NULL,
    embedding VECTOR(384) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS elements_compare_id_side_idx ON elements (compare_id, side);
CREATE INDEX IF NOT EXISTS elements_embedding_hnsw_idx ON elements USING hnsw (embedding vector_cosine_ops);
