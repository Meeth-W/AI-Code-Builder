import { CodeGenRequest, CodeGenResponse, Language, StreamChunk } from "@/types/codegen";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Generate code (synchronous, full response).
 */
export async function generateCode(request: CodeGenRequest): Promise<CodeGenResponse> {
  const res = await fetch(`${API_BASE}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

/**
 * Generate code with SSE streaming.
 * Calls the onChunk callback for each streamed piece, and onDone with the final result.
 */
export async function generateCodeStream(
  request: CodeGenRequest,
  onChunk: (text: string) => void,
  onDone: (result: { code: string; explanation: string; language: string; model: string }) => void,
  onError: (error: string) => void
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/generate/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const data: StreamChunk = JSON.parse(line.slice(6));
          if (data.error) {
            onError(data.error);
            return;
          }
          if (data.done && data.code) {
            onDone({
              code: data.code,
              explanation: data.explanation || "",
              language: data.language || request.language,
              model: data.model || "",
            });
          } else if (data.chunk) {
            onChunk(data.chunk);
          }
        } catch {
          // skip malformed lines
        }
      }
    }
  }
}

/**
 * Fetch supported languages list.
 */
export async function getLanguages(): Promise<Language[]> {
  const res = await fetch(`${API_BASE}/api/languages`);
  if (!res.ok) throw new Error("Failed to fetch languages");
  const data = await res.json();
  return data.languages;
}
