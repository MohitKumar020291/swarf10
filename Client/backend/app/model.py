from pydantic import BaseModel

class RegistrationForm(BaseModel):
    username: str
    password: str

class LoginForm(BaseModel):
    username: str
    password: str