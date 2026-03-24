import os
import json
from dotenv import load_dotenv
from typing import AsyncGenerator
from ..models.codegen import CodeGenRequest, CodeGenResponse

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage

load_dotenv()

# ── Configure Gemini ─────────────────────────────────────────────
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

MODEL_NAME = "gemini-2.5-flash"

# ── Supported languages ─────────────────────────────────────────
SUPPORTED_LANGUAGES = [
    {"id": "python", "name": "Python"},
    {"id": "javascript", "name": "JavaScript"},
    {"id": "typescript", "name": "TypeScript"},
    {"id": "java", "name": "Java"},
    {"id": "cpp", "name": "C++"},
    {"id": "c", "name": "C"},
    {"id": "csharp", "name": "C#"},
    {"id": "go", "name": "Go"},
    {"id": "rust", "name": "Rust"},
    {"id": "ruby", "name": "Ruby"},
    {"id": "php", "name": "PHP"},
    {"id": "swift", "name": "Swift"},
    {"id": "kotlin", "name": "Kotlin"},
    {"id": "sql", "name": "SQL"},
    {"id": "html", "name": "HTML/CSS"},
    {"id": "bash", "name": "Bash/Shell"},
]

# ── Prompt Engineering ───────────────────────────────────────────

SYSTEM_PROMPT = """You are an expert code generator built on GPT architecture principles. You specialize in producing clean, production-ready, well-documented code.

RULES:
1. Generate ONLY the code requested — no surrounding explanations in the code block.
2. Use modern, idiomatic patterns for the target language/framework.
3. Include appropriate error handling and input validation.
4. Add concise but helpful inline comments for complex logic.
5. Follow the language's official style guide (PEP 8 for Python, Airbnb for JS, etc.).
6. If a framework is specified, use its conventions and best practices.
7. Make the code production-ready — handle edge cases, use proper types.

RESPONSE FORMAT:
You MUST respond with a valid JSON object containing exactly these fields:
{
  "code": "the generated code as a string",
  "explanation": "a brief explanation of what the code does and key design decisions"
}

Do NOT wrap the JSON in markdown code fences. Return raw JSON only."""


def _build_messages(request: CodeGenRequest):
    """Build the ChatMessages list for LangChain."""
    messages = [SystemMessage(content=SYSTEM_PROMPT)]
    
    parts = []
    # Language & framework context
    lang_line = f"Target language: {request.language}"
    if request.framework:
        lang_line += f" (framework: {request.framework})"
    parts.append(lang_line)

    # Few-shot examples
    if request.few_shot_examples:
        parts.append("\n--- FEW-SHOT EXAMPLES (learn from these patterns) ---")
        for i, ex in enumerate(request.few_shot_examples, 1):
            parts.append(f"\nExample {i}:")
            parts.append(f"Prompt: {ex.prompt}")
            parts.append(f"Code:\n{ex.code}")
        parts.append("\n--- END EXAMPLES ---\n")

    # The actual request
    parts.append(f"Generate code for the following request:\n{request.prompt}")

    messages.append(HumanMessage(content="\n\n".join(parts)))
    return messages


# ── Generation Functions ─────────────────────────────────────────

def generate_code(request: CodeGenRequest) -> CodeGenResponse:
    """Generate code synchronously using LangChain + Gemini."""
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured. Set it in .env file.")

    llm = ChatGoogleGenerativeAI(
        model=MODEL_NAME,
        google_api_key=GEMINI_API_KEY,
        temperature=request.temperature,
        max_tokens=request.max_tokens,
    )

    messages = _build_messages(request)
    response = llm.invoke(messages)

    # Parse the JSON response
    raw_text = str(response.content).strip()

    # Handle cases where the model wraps output in code fences
    if raw_text.startswith("```"):
        lines = raw_text.split("\n")
        lines = lines[1:-1] if lines[-1].strip() == "```" else lines[1:]
        raw_text = "\n".join(lines).strip()
        
    # Also strip standard prefixes like ```json if they exist without newline
    if raw_text.startswith("json\n"):
        raw_text = raw_text[5:].strip()

    try:
        parsed = json.loads(raw_text)
        code = parsed.get("code", raw_text)
        explanation = parsed.get("explanation", "")
    except json.JSONDecodeError:
        # If not valid JSON, treat entire response as code
        code = raw_text
        explanation = "Generated code (model returned plain text instead of JSON)."

    # Extract tokens if available in the LangChain response metadata
    tokens_used = None
    if response.response_metadata and "token_usage" in response.response_metadata:
        tokens_used = response.response_metadata["token_usage"].get("total_tokens")

    return CodeGenResponse(
        code=code,
        language=request.language,
        explanation=explanation,
        prompt_used=str(messages[-1].content),
        tokens_used=tokens_used,
        model=MODEL_NAME,
    )


async def generate_code_stream(request: CodeGenRequest) -> AsyncGenerator[str, None]:
    """Generate code with streaming via LangChain. Yields SSE-formatted chunks."""
    if not GEMINI_API_KEY:
        yield f"data: {json.dumps({'error': 'GEMINI_API_KEY is not configured'})}\n\n"
        return

    llm = ChatGoogleGenerativeAI(
        model=MODEL_NAME,
        google_api_key=GEMINI_API_KEY,
        temperature=request.temperature,
        max_tokens=request.max_tokens,
    )

    messages = _build_messages(request)

    try:
        accumulated = ""
        
        async for chunk in llm.astream(messages):
            if chunk.content:
                accumulated += chunk.content
                yield f"data: {json.dumps({'chunk': chunk.content, 'done': False})}\n\n"

        # Parse final accumulated result
        raw_text = accumulated.strip()
        if raw_text.startswith("```"):
            lines = raw_text.split("\n")
            lines = lines[1:-1] if lines[-1].strip() == "```" else lines[1:]
            raw_text = "\n".join(lines).strip()
            
        if raw_text.startswith("json\n"):
            raw_text = raw_text[5:].strip()

        try:
            parsed = json.loads(raw_text)
            final_data = {
                "done": True,
                "code": parsed.get("code", raw_text),
                "explanation": parsed.get("explanation", ""),
                "language": request.language,
                "model": MODEL_NAME,
            }
        except json.JSONDecodeError:
            final_data = {
                "done": True,
                "code": raw_text,
                "explanation": "Generated code.",
                "language": request.language,
                "model": MODEL_NAME,
            }

        yield f"data: {json.dumps(final_data)}\n\n"

    except Exception as e:
        yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"
