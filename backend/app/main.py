from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.services.pdf_parser import extract_text_from_pdf
from app.services.link_extractor import extract_links
from app.services.platform_scrapers import fetch_all_stats
from app.services.llm_engine import generate_resume_report
from app.models.schemas import ResumeAnalysisResponse

app = FastAPI(title="ProofHire AI Resume Ranker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to ProofHire AI Resume Ranker API"}

@app.post("/analyze_resume", response_model=ResumeAnalysisResponse)
async def analyze_resume(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    # Read file content
    content = await file.read()
    
    # Extract text from PDF
    text = extract_text_from_pdf(content)
    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from PDF.")
        
    # Extract platform links
    links = extract_links(text)
    
    # Fetch platform stats
    stats = fetch_all_stats(links)
    
    # Generate summary and score using Ollama
    report = generate_resume_report(text, stats)
    
    return ResumeAnalysisResponse(
        links=links,
        stats=stats,
        summary=report.summary if report else "Could not generate summary.",
        score=report.score if report else 0,
        raw_llm_response=str(report) if report else "Failed to parse LLM response."
    )
