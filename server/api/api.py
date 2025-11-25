from fastapi import APIRouter, Depends, Response, Form, Body, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from helper import get_current_user
from typing import Annotated
import os
import httpx


from auth_handler import JWTBearer, create_jwt, get_username_from_token
from app.database import get_db
from app.models import User, DatabaseIndexRequest, QueryPayload
from helper import hash_password, check_password, is_model_ready


MODEL_ROUTER_ENDPOINT = os.getenv("MODEL_ENDPOINT", "http://model:8001/model")
QDRANT_ENDPOINT = os.getenv("QDRANT_URL", "http://qdrant:6333")
MY_ENDPOINT = os.getenv("MY_ENDPOINT", "http://localhost:8000/api")

APP_ENV = os.getenv("APP_ENV", "dev")

router = APIRouter()


@router.post("/verify")
async def verify():
    return {"message" : os.getenv("DATABASE_URL")}

@router.post("/register")
async def register(username: str = Form(...), password: str = Form(...), db: Annotated[Session, Depends(get_db)] = None):
    # ==== NOT CREATING AN EXTRA FUNCTION ====

    try:
        user = db.query(User).filter(User.username == username).first()
    except Exception as e:
        print("Error in fetchin User", e)
        return 

    if user:
        return JSONResponse(status_code=409, content={"message": "Username already exists"})
    hashed_password = hash_password(password=password)
    new_user = User(username=username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    # ==== NOT CREATING AN EXTRA FUNCTION ====
    return {"message": "User created successfully", "user_id": new_user.id}

@router.post("/login")
async def login(response: Response, username: str = Form(), password: str = Form(), db: Session = Depends(get_db)):
    # put extra tests and verifications here later
    # ==== NOT CREATING AN EXTRA FUNCTION ====
    # User is a table
    user = db.query(User).filter(User.username == username).first()
    # user exists?
    if not user:
        response.status_code = 401
        return {"message": "Invalid username"}
    # user password check
    print("password", password)
    hashed_password = hash_password(password=password)
    if not check_password(user_provided_password=password, hashed_password=hashed_password):
        response.status_code = 401
        return {"message": "Invalid password"}
    # ==== NOT CREATING AN EXTRA FUNCTION ====

    token = create_jwt(username=username, password=hashed_password)

    if APP_ENV == "dev":
        response.set_cookie(
            key="access_token",
            value=token,
            httponly=True,
            secure=False, #allow on localhost without HTTPS
            samesite="lax"
        )
    else:
        response.set_cookie(
            key="access_token",
            value=token,
            httponly=True,
            secure=True,
            samesite="strict"
        )
    return {"message": "Logged in successfully", "token": token}


@router.get("/test")
async def test(token: str = Depends(JWTBearer()), user_id: str = Depends(get_current_user)):
    # Add the logic for the lifecycle of api key
    async with httpx.AsyncClient() as client:
        end_point = MODEL_ROUTER_ENDPOINT + "/test"
        try:
            response = await client.get(end_point)
        except httpx.RequestError as exc:
            return {"message": f"An error occurred while requesting {exc.request.url} : {exc}."}
        model_response = response.json()
    return {"message": "API is working", "user_id": user_id, "model_response": model_response}


@router.post("/database_index")
async def database_index(
    token: str = Depends(JWTBearer()),
    payload: DatabaseIndexRequest = None,
):
    await is_model_ready()
    if payload is None:
        raise ValueError(f"payload is required and given = {payload}")
    file_contents = payload.file_contents
    dir_pathname = payload.dir_pathname

    if file_contents == {} or dir_pathname == "": return
    embeddings = None
    async with httpx.AsyncClient() as client:
        end_point = MODEL_ROUTER_ENDPOINT + "/get_embeddings"
        try:
            response = await client.post(end_point, json=file_contents)
            response.raise_for_status()
            embeddings = response.json()
            # embeddings:- {file_name: [[vector_embedding1, text1], [vector_embedding2, text2], ...]}
        except httpx.RequestError as exc:
            return {"message": f"An error occurred while requesting {exc.request.url} : {exc}."} 
    
    if embeddings == None:
        raise ("Embeddings not created successfully!")


    async with httpx.AsyncClient() as client:
        print("Setting UP the qdrant")
        try:
            # ====SET UP Qdrant ======
            qdrant_setup_end_point = MODEL_ROUTER_ENDPOINT + "/setup_qdrant"
            username = get_username_from_token(token)
            creds = {
                "username": username,
                "project_id": dir_pathname
            }
            response = await client.post(qdrant_setup_end_point, json=creds)
            response_json = response.json()
            if response_json.get("status") == "created":
                print("response_json", response_json)

            # Setting the collection_name as env variable and global
            global collection_name
            collection_name = response_json.get("collection_name")
            os.environ["collection_name"] = collection_name

            # ==== Inserting embedding =====
            json_post = {
                "collection_name": response_json.get("collection_name"),
                "embeddings": embeddings
            }
            insert_embeddings_end_point = MODEL_ROUTER_ENDPOINT + "/insert_embeddings" 
            response = await client.post(insert_embeddings_end_point, json=json_post)
            content = {"status": "success", "collection_name": collection_name}
            return JSONResponse(
                        content=content
                    )
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error setting up Qdrant: {e}")


@router.post("/query")
async def query(
    query_payload: QueryPayload,
    token: str = Depends(JWTBearer()),
):
    query = query_payload.query
    collection_name = query_payload.collection_name
    async with httpx.AsyncClient() as client:
        query_model_ep = MODEL_ROUTER_ENDPOINT + "/query"
        response = await client.post(query_model_ep, json={"query": query, "collection_name": collection_name})
        print(response.json())
