# Client has to give their credientials for creation of a tenant
# And some extra storage - such as embeddings

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from app.model import LoginForm
from app.api import router as api_router


app = FastAPI()
app.include_router(api_router, prefix="/client_api")

APP_ENV = os.getenv("APP_ENV", "dev")
origins = None 
if APP_ENV == "dev":
    origins = "http://localhost:3000"
else:
    origins = "swarf://-"

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

load_dotenv()
API_ENDPOINT = os.getenv("api_ep", "http://localhost:8000")


@app.on_event("startup")
async def startup_event():
    print("Client application has started")
