from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.schemas.ask import AskRequest, AskResponse
from app.security import RateLimiter
from app.services.assistant import answer_question, detect_language

router = APIRouter(prefix="/api", tags=["ask"])
limiter = RateLimiter(settings.rate_limit)


@router.post("/ask", response_model=AskResponse)
async def ask(
    body: AskRequest,
    request: Request,
    session: AsyncSession = Depends(get_session),
) -> AskResponse:
    client = request.client.host if request.client else "local"
    if not limiter.allow(client):
        raise HTTPException(
            status_code=429,
            detail="Too many questions. The limit is a protection, wait a minute and try again.",
        )
    language = detect_language(body.question, body.language)
    try:
        return await answer_question(session, body.question.strip(), language)
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="PostgreSQL is not reachable") from exc
