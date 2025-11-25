from fastapi import FastAPI, Request

from model import hf_embedding, bge_m3_embedding
from api import router as model_router

app = FastAPI()

app.include_router(model_router, prefix="/model")

@app.on_event("startup")
async def startup_event():
    print("Starting up...")
    app.state.hf_embedding = hf_embedding
    app.state.bge_m3_embedding = bge_m3_embedding
    print("Model loaded successfully")


