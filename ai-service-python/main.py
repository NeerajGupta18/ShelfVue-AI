from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any

from agent import run_agent
from scoring import compute_esg_score

app = FastAPI(title="ShelfVue AI Service", version="1.0.0")


class AskRequest(BaseModel):
    question: str
    products: List[Dict[str, Any]] = []
    store_name: str = "the store"


class AskResponse(BaseModel):
    answer: str


class EsgScoreRequest(BaseModel):
    product: Dict[str, Any]


class EsgScoreResponse(BaseModel):
    score: int
    label: str
    reasons: List[str]


@app.get("/health")
def health():
    return {"status": "ok", "service": "shelfvue-ai-service"}


@app.post("/ask", response_model=AskResponse)
def ask(payload: AskRequest):
    """
    Natural-language inventory Q&A, powered by a LangGraph ReAct agent with
    tools for keyword search, low-stock alerts, ESG lookups, and cross-module
    summaries. This is the "Agentic AI / RAG / Chatbots" piece of the JD.
    """
    try:
        answer = run_agent(payload.question, payload.products, payload.store_name)
        return AskResponse(answer=answer)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agent error: {exc}")


@app.post("/esg-score", response_model=EsgScoreResponse)
def esg_score(payload: EsgScoreRequest):
    """
    Direct, non-agentic ESG scoring endpoint - used by the Node gateway to
    cache a score onto a product right after it's created, without going
    through the full agent loop.
    """
    result = compute_esg_score(payload.product)
    return EsgScoreResponse(**result)
