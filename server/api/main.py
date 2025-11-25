from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api import router as api_router
from helper import make_allow_origins
import os


app = FastAPI()

APP_ENV = os.getenv("APP_ENV", "dev")
allowed_origins = make_allow_origins(APP_ENV=APP_ENV)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(api_router, prefix="/api")
