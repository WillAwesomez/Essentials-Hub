from pwdlib import PasswordHash
from fastapi import HTTPException, Request

from database import SessionLocal
from models import User

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )


def authenticate_viewer(
    request: Request
) -> User:
    user_id = request.session.get(
        "user_id"
    )

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    with SessionLocal() as session:
        user = session.get(
            User,
            user_id
        )

        if user is None:
            request.session.clear()

            raise HTTPException(
                status_code=401,
                detail="Not authenticated"
            )

        return user


def authenticate_contributor(
    request: Request
) -> User:
    user = authenticate_viewer(
        request
    )

    if user.access_role not in (
        "Contributor",
        "Administrator"
    ):
        raise HTTPException(
            status_code=403,
            detail="Insufficient permissions"
        )

    return user


def authenticate_administrator(
    request: Request
) -> User:
    user = authenticate_viewer(
        request
    )

    if user.access_role != "Administrator":
        raise HTTPException(
            status_code=403,
            detail="Insufficient permissions"
        )

    return user