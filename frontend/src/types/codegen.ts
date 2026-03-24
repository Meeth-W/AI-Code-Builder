export interface FewShotExample {
  prompt: string;
  code: string;
}

export interface CodeGenRequest {
  prompt: string;
  language: string;
  framework?: string;
  few_shot_examples: FewShotExample[];
  temperature: number;
  max_tokens: number;
}

export interface CodeGenResponse {
  code: string;
  language: string;
  explanation: string;
  prompt_used: string;
  tokens_used: number | null;
  model: string;
}

export interface Language {
  id: string;
  name: string;
}

export interface StreamChunk {
  chunk?: string;
  done: boolean;
  code?: string;
  explanation?: string;
  language?: string;
  model?: string;
  error?: string;
}

export interface HistoryItem {
  id: string;
  prompt: string;
  language: string;
  framework?: string;
  code: string;
  explanation: string;
  timestamp: number;
}
