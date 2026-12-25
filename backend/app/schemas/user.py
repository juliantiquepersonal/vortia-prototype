from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, EmailStr, Field

from app.models import Role
from app.schemas.common import Address, City, InputModel, Name, OutputModel, Phone

Email = Annotated[EmailStr, AfterValidator(str.lower)]


# Las contraseñas no heredan de InputModel: no se deben recortar sus espacios.
class LoginIn(BaseModel):
    email: Email
    password: str = Field(max_length=128)


class RegisterIn(BaseModel):
    name: Name
    email: Email
    password: str = Field(min_length=8, max_length=128)


class ProfileIn(InputModel):
    name: Name
    phone: Phone | Literal[""] = ""
    address: Address | Literal[""] = ""
    city: City | Literal[""] = ""


class UserOut(OutputModel):
    id: int
    name: str
    email: str
    role: Role
    phone: str
    address: str
    city: str
