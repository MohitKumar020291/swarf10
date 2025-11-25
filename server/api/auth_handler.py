from decouple import config
import jwt
import time

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Request, HTTPException




JWT_SECRET = config("secret")
JWT_ALGORITHM = config("algorithm")


def create_jwt(username: str, password: str):
    # Function to check if the user is valid can be added here
    payload = {
        "username": username,
        "password": password,
        "expires": time.time() + 1800,
    }

    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return token


def decode_jwt(token: str):
    try:
        try:
            decoded_token = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        except jwt.DecodeError:
            return None
        if decoded_token["expires"] >= time.time():
            return decoded_token
        else:
            return None
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
    
def get_username_from_token(token: str):
    try:
        decoded_token = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return decoded_token["username"]
    except jwt.DecodeError:
        return None


class JWTBearer(HTTPBearer):
    def __init__(self, auto_error: bool = True):
        super(JWTBearer, self).__init__(auto_error=auto_error)

    def verify_jwt(self, token: str) -> bool:
        is_token_valid: bool = False
        try:
            payload = decode_jwt(token)
        except:
            payload = None
        if payload:
            is_token_valid = True
        return is_token_valid
    
    async def __call__(self, request: Request):
        token = request.cookies.get("access_token")  # read JWT from cookie
        if not token:
            print("TOKEN NOT Received")
            raise HTTPException(status_code=403, detail="Missing token")
        if not self.verify_jwt(token):
            print("TOKEN HAS Expired")
            raise HTTPException(status_code=403, detail="Invalid token or expired")
        return token