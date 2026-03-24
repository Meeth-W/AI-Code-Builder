from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import codegen

app = FastAPI(
    title="AI Code Builder API",
    description="AI-powered code generation using Gemini API with prompt engineering and few-shot learning.",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────
app.include_router(codegen.router)


@app.get("/")
def root():
    return {
        "service": "AI Code Builder API",
        "version": "1.0.0",
        "docs": "/docs",
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)