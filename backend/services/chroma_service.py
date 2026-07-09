import chromadb
from chromadb.config import Settings as ChromaSettings
from config import get_settings

settings = get_settings()

_client = None
_collection = None


def get_chroma_client() -> chromadb.PersistentClient:
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(
            path=settings.chroma_db_path,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def get_resume_collection():
    global _collection
    if _collection is None:
        client = get_chroma_client()
        _collection = client.get_or_create_collection(
            name="resumes",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def store_resume(session_id: str, text: str, metadata: dict = None):
    """Store resume text in ChromaDB."""
    collection = get_resume_collection()
    collection.upsert(
        documents=[text],
        ids=[session_id],
        metadatas=[metadata or {}],
    )


def query_similar_resumes(query: str, n_results: int = 3) -> list[dict]:
    """Query ChromaDB for similar resume content."""
    collection = get_resume_collection()
    results = collection.query(
        query_texts=[query],
        n_results=min(n_results, collection.count() or 1),
    )
    return results.get("documents", [[]])[0]
