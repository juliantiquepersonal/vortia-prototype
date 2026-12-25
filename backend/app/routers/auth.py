from fastapi import APIRouter, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.core.deps import SESSION_COOKIE, CurrentUser, DbSession
from app.core.security import create_token, hash_password, verify_password
from app.models import User
from app.schemas.user import LoginIn, ProfileIn, RegisterIn, UserOut

router = APIRouter(prefix="/api/auth", tags=["Usuarios y perfil"])


def _start_session(response: Response, user: User) -> None:
    # HttpOnly: JavaScript no puede leer la sesión.
    response.set_cookie(
        SESSION_COOKIE,
        create_token(user.id),
        max_age=settings.session_hours * 3600,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, response: Response, db: DbSession):
    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ya existe una cuenta con ese correo") from None
    _start_session(response, user)
    return user


@router.post("/login", response_model=UserOut)
def login(data: LoginIn, response: Response, db: DbSession):
    user = db.scalar(select(User).where(User.email == data.email))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Correo o contraseña incorrectos")
    _start_session(response, user)
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE)


@router.get("/me", response_model=UserOut)
def read_profile(user: CurrentUser):
    return user


@router.put("/me", response_model=UserOut)
def update_profile(data: ProfileIn, user: CurrentUser, db: DbSession):
    for field, value in data.model_dump().items():
        setattr(user, field, value)
    db.commit()
    return user
