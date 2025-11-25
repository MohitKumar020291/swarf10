from sqlalchemy import Column, Integer, String
from .database import Base
from pydantic import BaseModel


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, nullable=False)
    hashed_password = Column(String, unique=True, index=True)

class RegistrationPayload(BaseModel):
    username: str
    password: str

class LoginPayload(BaseModel):
    username: str
    password: str

class DatabaseIndexRequest(BaseModel):
    file_contents: dict[str, list[str]]
    dir_pathname: str

class QueryPayload(BaseModel):
    query: str
    collection_name: str