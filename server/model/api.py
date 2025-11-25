from fastapi import APIRouter, Request, HTTPException, Body
from fastapi.responses import JSONResponse
import logging
import os
import requests
import tempfile
import uuid
from qdrant_client import QdrantClient
from qdrant_client.http import models as model

from helper import docs_from_code, text2LlamaDoc, sanitize_collection_name


EMBEDDING_SIZE_SMALL_EN = os.getenv("EMBEDDING_SIZE_SMALL_EN", 384)
EMBEDDING_SIZE_BGE_M3 = os.getenv("EMBEDDING_SIZE_BGE_M3", 1024)


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


router = APIRouter()

@router.get("/is_model_ready")
async def test(request: Request):
    hf_embedding = request.app.state.hf_embedding
    bge_m3_embedding = request.app.state.bge_m3_embedding

    print("Model loading working")
    content = {"message": "Model is loaded"}
    return JSONResponse(content=content)


@router.post("/get_embeddings")
async def get_embeddings(
    request: Request, 
    file_contents: dict
):
    """
        file_contents: {abs_file_path_1: [file_content, extension], abs_file_path_2: [file_content, extension], ...}
    """
    bge_m3_embedding = request.app.state.bge_m3_embedding
    embeddings = dict()
    for abs_file_path, file_content in file_contents.items():
        docs =  docs_from_code(file_path=abs_file_path, file_content=file_content) #these are from langchain for better splitting of the code
        docs_llama_index = [text2LlamaDoc(text=doc.page_content, metadata=doc.metadata) for doc in docs]
        # Creating embeddings - chunks of code
        embeddings[abs_file_path] = [[bge_m3_embedding.get_text_embedding(doc.text), doc.text] for doc in docs_llama_index]
        # Full code embedding
        embeddings[abs_file_path].append([bge_m3_embedding.get_text_embedding(file_content[0]), file_content[0]])

    return embeddings


@router.post("/setup_qdrant")
async def setup_qdrant(creds: dict):
    username = creds["username"]
    project_id = creds["project_id"]
    collection_name = sanitize_collection_name(f"{username}_{project_id}")

    try:
        qdrant = QdrantClient(url="http://qdrant:6333")
        try:
            qdrant.delete_collection(collection_name=collection_name)
        except Exception:
            pass

        qdrant.create_collection(
            collection_name=collection_name,
            vectors_config=model.VectorParams(
                size=EMBEDDING_SIZE_BGE_M3,
                distance=model.Distance.COSINE
            )
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error setting up Qdrant: {e}")

    return {
        "collection_name": collection_name,
        "status": "created"
    }

from pydantic import BaseModel

class InsertEmbeddingsRequest(BaseModel):
    collection_name: str
    embeddings: dict

@router.post("/insert_embeddings")
async def insert_embeddings(
    payload: InsertEmbeddingsRequest
):
    """
    embeddings:- {
        file_name1: [[vector_embedding1, text1], [vector_embedding2, text2], ...], 
        file_name2: [[vector_embedding1, text1], [vector_embedding2, text2], ...], 
    }
    """
    collection_name = payload.collection_name
    embeddings = payload.embeddings

    qdrant = QdrantClient(url="http://qdrant:6333")

    if embeddings is None: return

    for file_name, nested_vector_text_list in embeddings.items():
        points = []
        for vector, text in nested_vector_text_list:
            points.append(model.PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    "file_name": file_name,
                    "text": text
                }
            ))
        qdrant.upsert(collection_name=collection_name, points=points)
    
    return {"status": "success"}


@router.post("/query")
async def query(
    request: Request,
    query: str = Body(...),
    collection_name: str = Body(...)
):
    # make vector of query
    bge_m3_embedding = request.app.state.bge_m3_embedding
    try:
        query_embedding = bge_m3_embedding.get_query_embedding(query) #dense vector
    except Exception:
        raise HTTPException(status_code=500, detail="Error in getting query embedding")

    try:
        qdrant = QdrantClient(url="http://qdrant:6333")
        try:
            # There is a race condition - if the collection gets deleted just after this?
            exists = qdrant.collection_exists(collection_name=collection_name)
        except Exception:
            raise HTTPException(status_code=404, detail=f"Collection {collection_name} does not exist")
        if not exists:
            raise HTTPException(f"collection_name: {collection_name} does not exists.")
    except Exception:
        raise HTTPException(status_code=500, detail="cannot get qdrant client")

    try:
        similar_embeddings = qdrant.query_points(
            collection_name=collection_name,
            query=query_embedding,
            limit=3
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"cannot search embeddings, Exception occurred:\n {e}\n")

    results = [p.dict() for p in similar_embeddings]

    return JSONResponse(
        content={"similar_embeddings": results},
        status_code=200
    )