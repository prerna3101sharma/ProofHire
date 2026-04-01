from pydantic import BaseModel
from typing import Dict, Any, List, Optional

class LLMReport(BaseModel):
    """The structured output from the LLM."""
    summary: str
    score: int

class ResumeAnalysisResponse(BaseModel):
    links: Dict[str, str]
    stats: Dict[str, Any]
    summary: Optional[str] = None
    score: Optional[int] = None
    raw_llm_response: Optional[str] = None
