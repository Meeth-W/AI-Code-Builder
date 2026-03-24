from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from ..models.codegen import CodeGenRequest, CodeGenResponse, ErrorResponse
from ..services.gemini_service import generate_code, generate_code_stream, SUPPORTED_LANGUAGES

router = APIRouter(prefix="/api", tags=["code-generation"])


@router.get("/languages")
def get_languages():
    """Return the list of supported programming languages."""
    return {"languages": SUPPORTED_LANGUAGES}


@router.post("/generate", response_model=CodeGenResponse, responses={500: {"model": ErrorResponse}})
def post_generate(request: CodeGenRequest):
    """Generate code from a natural language prompt using Gemini + prompt engineering."""
    try:
        result = generate_code(request)
        return result
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Code generation failed: {str(e)}")


@router.post("/generate/stream")
async def post_generate_stream(request: CodeGenRequest):
    """Stream code generation via Server-Sent Events."""
    return StreamingResponse(
        generate_code_stream(request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
