from pydantic import BaseModel, Field
from typing import Optional


class FewShotExample(BaseModel):
    """A single few-shot example pair for in-context learning."""
    prompt: str = Field(..., description="The input prompt/description")
    code: str = Field(..., description="The expected code output")


class CodeGenRequest(BaseModel):
    """Request body for code generation."""
    prompt: str = Field(..., min_length=1, description="Natural language description of the code to generate")
    language: str = Field(default="python", description="Target programming language")
    framework: Optional[str] = Field(default=None, description="Target framework (e.g., React, FastAPI, Express)")
    few_shot_examples: list[FewShotExample] = Field(default_factory=list, description="Few-shot examples for in-context learning")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="Generation temperature (0=deterministic, 2=creative)")
    max_tokens: int = Field(default=4096, ge=100, le=8192, description="Maximum tokens in the response")


class CodeGenResponse(BaseModel):
    """Response body for code generation."""
    code: str = Field(..., description="The generated code")
    language: str = Field(..., description="Programming language of the output")
    explanation: str = Field(default="", description="Explanation of the generated code")
    prompt_used: str = Field(default="", description="The engineered prompt that was sent to the model")
    tokens_used: Optional[int] = Field(default=None, description="Approximate token count")
    model: str = Field(default="", description="Model identifier used")


class ErrorResponse(BaseModel):
    """Standard error response."""
    error: str
    detail: Optional[str] = None
