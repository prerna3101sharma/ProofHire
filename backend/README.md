# ProofHire Backend

This is the backend for the AI-powered recruitment agent, ProofHire. It uses FastAPI, LangChain, and Ollama to parse resumes and evaluate candidates.

## Getting Started

### Prerequisites

- Python 3.10+
- Docker & Docker Compose (Recommended)
- [Ollama](https://ollama.ai/) (Required for local setup)

### Option 1: Using Docker Compose (Recommended)

This method starts both the FastAPI server and the Ollama service automatically.

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Start the services:
    ```bash
    docker compose up --build
    ```
3.  Pull the required LLM model (e.g., `llama3`):
    ```bash
    docker exec -it backend-ollama-1 ollama pull llama3
    ```
4.  The server will be available at `http://localhost:8000`.
5.  The interactive API documentation is available at `http://localhost:8000/docs`.

### Option 2: Running Locally (Recommended for macOS Desktop)

Use this method if you encounter timeouts when pulling models in Docker. Running Ollama natively on macOS is often faster and more stable.

1.  **Install Ollama:**
    Download and install Ollama for macOS from [ollama.com](https://ollama.com).

2.  **Pull the Model Natively:**
    Open your terminal and run:
    ```bash
    ollama pull llama3
    ```

3.  **Set Up the Backend:**
    Navigate to the `backend` directory:
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    pip install -r requirements.txt
    ```

4.  **Start the FastAPI Server:**
    Run the server using Uvicorn. It will connect to your local Ollama by default (`http://localhost:11434`).
    ```bash
    uvicorn app.main:app --reload
    ```

5.  **Access the API:**
    - Server: `http://localhost:8000`
    - Swagger UI: `http://localhost:8000/docs`


## API Endpoints

-   `GET /`: Welcome message.
-   `POST /analyze_resume`: Upload a PDF resume for analysis.
