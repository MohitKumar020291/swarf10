from fastapi import APIRouter, Form, Body, Request
from typing import Annotated
from dotenv import load_dotenv
import os
import httpx
import json

from app.model import LoginForm, RegistrationForm
from app.helper import list_all_files_and_dirs

router = APIRouter()
load_dotenv()
MY_ENDPOINT = os.getenv("my_ep", "http://localhost:8080/client_api")
API_ENDPOINT = os.getenv("api_ep", "http://localhost:8000/api")

@router.post("/verify")
async def verify():
    print()
    return {"message": "Client API is working"}


@router.post("/register")
async def register(form_data: Annotated[RegistrationForm, Form()]):
    async with httpx.AsyncClient() as client:
        request_ep = API_ENDPOINT + "/register"
        response = await client.post(request_ep, json=form_data.dict())
        # handle 409 here too
        return response.json()


@router.post("/login")
async def auth(form_data: Annotated[LoginForm, Form()]):
    async with httpx.AsyncClient() as client:
        request_ep = API_ENDPOINT + "/login"
        print(form_data.dict())
        response = await client.post(request_ep, data=form_data.dict())
        # Even if the client modifies this - they cannot login as the token has to be correct.
        # But this makes it vulnerable that the same token might be used from the multiple devices.
        # How they might be able to store the token as cookie in an electron app?
        if response.status_code != 200:
            # stop here if login failed
            return {"error": "Login failed", "details": response.json()}

        print(response.cookies)

        # database_index setup includes
        # going through all files - creating embeddings for each file
        # saving them inside qdrant
        dir_pathname = "/home/mohitb1i/pytorch_env/swarf/Client/backend/app/" #this should be saved when the folder is opened
        database_index_ep = MY_ENDPOINT + "/client_api/database_index"
        database_index_setup = await client.post(database_index_ep, data={"dir_pathname": dir_pathname})


@router.post("/database_index")
async def database_index(request:Request, dir_pathname: str = Form(...)):
    all_files, all_dirs = list_all_files_and_dirs(dir_pathname)

    allowed_extensions = ['py']
    file_contents = dict()

    for file_path in all_files:
        extension = file_path.split('.')[-1]
        if extension in allowed_extensions:
            abs_file_path = os.path.abspath(file_path)
            with open(abs_file_path, 'r') as f:
                file_contents[file_path] = [f.read(), extension]

    data = {
        "file_contents": file_contents,
        "dir_pathname": dir_pathname
    }
    cookies = request.cookies
    async with httpx.AsyncClient(cookies=cookies) as client:
        request_ep = API_ENDPOINT + "/database_index"
        response = await client.post(request_ep, data=data)
        return response.json()
