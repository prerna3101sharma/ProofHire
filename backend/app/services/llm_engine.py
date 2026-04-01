from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from typing import Dict, Any, Optional
import os
from app.models.schemas import LLMReport

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")

# Set up the parser
parser = PydanticOutputParser(pydantic_object=LLMReport)

def generate_resume_report(text: str, stats: Dict[str, Any]) -> Optional[LLMReport]:
    """Uses Ollama to summarize and score the resume with structured output."""
    llm = Ollama(model="llama3", base_url=OLLAMA_HOST)
    
    prompt_template = """
    You are an AI Recruitment Assistant. Analyze the following resume text and platform stats.
    
    ### Guidelines:
    - Summary: Highlight key technical skills, years of experience, and notable projects.
    - Score: Assign a score from 0 to 100.
      - 80-100: Exceptional (Strong Github activity, high-rank competitive programming, or senior experience).
      - 50-79: Solid candidate (Good projects, decent platform stats).
      - 0-49: Needs improvement (Lacks specific tech stack or has weak professional platform presence).

    ### Examples:
    Example 1:
    - Input: Text about a Senior Java Dev with 10 years experience. Github has 500 stars.
    - Output: {{"summary": "Senior Java Developer with 10+ years of experience. Highly active on GitHub with several popular open-source projects.", "score": 95}}

    Example 2:
    - Input: Text about a student with no projects and empty Github.
    - Output: {{"summary": "Junior candidate or student. Lacks professional experience and has no visible project work on GitHub/LeetCode.", "score": 30}}

    ### Analysis Subject:
    Resume Text: {text}
    Platform Stats: {stats}

    {format_instructions}
    """
    
    prompt = PromptTemplate(
        template=prompt_template,
        input_variables=["text", "stats"],
        partial_variables={"format_instructions": parser.get_format_instructions()}
    )
    
    chain = prompt | llm | parser
    
    try:
        response = chain.invoke({"text": text[:2000], "stats": str(stats)})
        return response
    except Exception as e:
        print(f"Error parsing LLM response: {e}")
        # Fallback or re-try logic could go here
        return None
