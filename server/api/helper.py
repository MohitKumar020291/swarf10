from auth_handler import JWTBearer, decode_jwt
from fastapi import Depends
from passlib.context import CryptContext
import httpx
import os
from fastapi import HTTPException


async def get_current_user(token: str = Depends(JWTBearer())):
    # decode JWT and return user id
    user_id = decode_jwt(token)["user_id"]
    return user_id


def hash_password(password: str) -> str:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    hashed_password = pwd_context.hash(password)
    import bcrypt
    print(bcrypt.__version__)
    return hashed_password


def check_password(user_provided_password: str, hashed_password: str):
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    if pwd_context.verify(user_provided_password, hashed_password):
        return True
    else:
        return False
    
def make_allow_origins(APP_ENV):
    allowed_origins = [] 
    if APP_ENV == "dev":
        allowed_origins.append("http://localhost:3000")
    else:
        allowed_origins.append("swarf://-")

    return allowed_origins

async def is_model_ready():
    MODEL_ROUTER_ENDPOINT = os.getenv("MODEL_ENDPOINT", "http://model:8001/model")
    if_ready_ep = MODEL_ROUTER_ENDPOINT + "/is_model_ready"
    response = None
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(if_ready_ep)
        except:
            raise HTTPException(status_code=response.status)
    if response is None:
        is_model_ready()
    else:
        return
    ...