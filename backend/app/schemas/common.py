from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints


class InputModel(BaseModel):
    """Base de los datos que entran: recorta espacios y rechaza campos extra."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class OutputModel(BaseModel):
    """Base de los datos que salen: se construye desde los modelos de SQLAlchemy."""

    model_config = ConfigDict(from_attributes=True)


Name = Annotated[str, StringConstraints(min_length=2, max_length=80)]
Phone = Annotated[str, StringConstraints(pattern=r"^\+?[0-9 ]{7,18}$")]
Address = Annotated[str, StringConstraints(min_length=5, max_length=160)]
City = Annotated[str, StringConstraints(min_length=2, max_length=80)]
