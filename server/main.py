from fastapi import FastAPI

from server.model.model import hf_embedding
from server.api.api import router as api_router


app = FastAPI()

app.include_router(api_router, prefix="/server_api")

@app.on_event("startup")
async def startup_event():
    print("Starting up...")
    app.state.model = hf_embedding
    print("Model loaded and ready.")
