"use client";

import { useState, useEffect } from "react";
import { generateCodeStream, getLanguages } from "@/services/api/codegen";
import { Language, HistoryItem, FewShotExample } from "@/types/codegen";
import PromptInput from "../components/PromptInput";
import CodeBlock from "../components/CodeBlock";

export default function DashboardPage() {
  // State
  const [languages, setLanguages] = useState<Language[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [fewShotExamples, setFewShotExamples] = useState<FewShotExample[]>([]);
  
  // Current Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentResult, setCurrentResult] = useState<{
    code: string;
    explanation: string;
    language: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Panels state
  const [showFewShotPanel, setShowFewShotPanel] = useState(false);
  const [newFewShotPrompt, setNewFewShotPrompt] = useState("");
  const [newFewShotCode, setNewFewShotCode] = useState("");

  // Load languages on mount
  useEffect(() => {
    getLanguages()
      .then((langs) => setLanguages(langs))
      .catch((err) => console.error("Failed to load languages:", err));
  }, []);

  // Handlers
  const handleGenerate = async (
    prompt: string,
    language: string,
    framework: string,
    temperature: number
  ) => {
    setIsGenerating(true);
    setError(null);
    setCurrentResult({ code: "", explanation: "", language });

    try {
      await generateCodeStream(
        { prompt, language, framework, temperature, few_shot_examples: fewShotExamples, max_tokens: 4096 },
        (chunk) => {
          setCurrentResult((prev) => prev ? { ...prev, code: prev.code + chunk } : null);
        },
        (finalResult) => {
          setCurrentResult(finalResult);
          
          // Save to history
          const newItem: HistoryItem = {
            id: Date.now().toString(),
            prompt,
            language,
            framework,
            code: finalResult.code,
            explanation: finalResult.explanation,
            timestamp: Date.now(),
          };
          setHistory((prev) => [newItem, ...prev]);
          setIsGenerating(false);
        },
        (err) => {
          setError(err);
          setIsGenerating(false);
        }
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
      setIsGenerating(false);
    }
  };

  const handleAddFewShot = () => {
    if (!newFewShotPrompt.trim() || !newFewShotCode.trim()) return;
    setFewShotExamples((prev) => [
      ...prev,
      { prompt: newFewShotPrompt, code: newFewShotCode }
    ]);
    setNewFewShotPrompt("");
    setNewFewShotCode("");
  };

  const handleRemoveFewShot = (index: number) => {
    setFewShotExamples((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex w-full h-full relative">
      
      {/* ── LEFT SIDEBAR: History ──────────────────────── */}
      <div className="w-64 border-r border-white/5 bg-void/50 backdrop-blur-md flex flex-col shrink-0">
        <div className="p-4 border-b border-white/5">
          <button 
            onClick={() => {
              setCurrentResult(null);
              setError(null);
            }}
            className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-star text-sm font-medium py-2 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Session
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ash mb-3 px-1">Recent</h3>
          {history.length === 0 ? (
            <p className="text-sm text-white/20 italic px-1">No history yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentResult({ code: item.code, explanation: item.explanation, language: item.language })}
                  className="text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
                >
                  <p className="text-sm text-bone font-medium truncate group-hover:text-accent-bright transition-colors">
                    {item.prompt}
                  </p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-ash">{item.language}</span>
                    <span className="text-[10px] text-white/30">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── CENTER: Main Workspace ─────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 p-6 relative gap-6">
        
        {/* Top Controls */}
        <div className="flex justify-between items-center shrink-0">
          <h1 className="text-xl font-semibold text-bone">Generation Workspace</h1>
          
          <button
            onClick={() => setShowFewShotPanel(!showFewShotPanel)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all ${
              showFewShotPanel || fewShotExamples.length > 0
                ? "bg-accent/20 text-accent-bright border border-accent/30"
                : "bg-white/5 text-ash hover:bg-white/10 border border-white/5"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
            Few-Shot Learning
            {fewShotExamples.length > 0 && (
              <span className="ml-1 flex items-center justify-center w-5 h-5 rounded-full bg-accent text-void text-[10px] font-bold">
                {fewShotExamples.length}
              </span>
            )}
          </button>
        </div>

        {error && (
          <div className="shrink-0 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm flex items-start gap-2">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p>{error}</p>
          </div>
        )}

        {/* Dynamic Inner Layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          
          {/* Output / Input Stack */}
          <div className="flex-1 flex flex-col min-w-0 gap-6">
            
            {/* Output Panel (Grows to fill) */}
            <div className="flex-1 min-h-0 rounded-xl relative">
              <CodeBlock 
                code={currentResult?.code || ""} 
                language={currentResult?.language || ""} 
                isStreaming={isGenerating} 
              />
              
              {/* Optional Explanation Float */}
              {currentResult?.explanation && !isGenerating && (
                <div className="absolute bottom-4 right-4 max-w-sm glass p-4 rounded-lg border border-accent/20 shadow-xl z-10 custom-scrollbar overflow-y-auto max-h-48 text-sm text-bone">
                  <h4 className="text-xs font-bold text-accent-bright mb-1 uppercase tracking-wider">AI Explanation</h4>
                  <p className="whitespace-pre-wrap leading-relaxed">{currentResult.explanation}</p>
                </div>
              )}
            </div>

            {/* Input Panel (Fixed height) */}
            <div className="shrink-0">
              <PromptInput 
                onGenerate={handleGenerate} 
                isGenerating={isGenerating} 
                languages={languages} 
              />
            </div>
          </div>

          {/* ── RIGHT PANEL: Few-Shot Manager (Collapsible) */}
          {showFewShotPanel && (
            <div className="w-80 shrink-0 bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-4 overflow-y-auto custom-scrollbar shadow-2xl animate-fade-in-up">
              <div className="flex items-center justify-between pb-2 border-b border-white/5 shrink-0">
                <div>
                  <h3 className="text-sm font-semibold text-bone">Few-Shot Context</h3>
                  <p className="text-xs text-ash mt-0.5">Teach the AI your patterns</p>
                </div>
                <button onClick={() => setShowFewShotPanel(false)} className="text-ash hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* List of current examples */}
              <div className="flex-1 flex flex-col gap-3 min-h-[100px]">
                {fewShotExamples.length === 0 ? (
                  <div className="text-center py-6 text-White/30 border border-dashed border-white/10 rounded-lg">
                    <p className="text-xs uppercase tracking-wider">No examples added</p>
                  </div>
                ) : (
                  fewShotExamples.map((ex, i) => (
                    <div key={i} className="bg-void border border-white/10 rounded-lg p-3 relative group">
                      <button 
                        onClick={() => handleRemoveFewShot(i)}
                        className="absolute top-2 right-2 p-1 rounded-md bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-ash opacity-0 group-hover:opacity-100 transition-all"
                        aria-label="Remove example"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                      <div className="text-xs font-semibold text-accent-bright mb-1 truncate pr-6">{ex.prompt}</div>
                      <div className="text-[10px] font-mono text-ash bg-white/5 p-2 rounded max-h-24 overflow-y-auto custom-scrollbar break-all whitespace-pre-wrap">
                        {ex.code}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add new example form */}
              <div className="shrink-0 flex flex-col gap-2 pt-3 border-t border-white/5">
                <input 
                  type="text" 
                  value={newFewShotPrompt}
                  onChange={(e) => setNewFewShotPrompt(e.target.value)}
                  placeholder="e.g. A basic endpoint" 
                  className="bg-void border border-white/10 rounded-md px-3 py-2 text-sm text-bone focus:border-accent focus:outline-none w-full"
                />
                <textarea 
                  value={newFewShotCode}
                  onChange={(e) => setNewFewShotCode(e.target.value)}
                  placeholder="The code snippet..." 
                  className="bg-void border border-white/10 rounded-md px-3 py-2 text-sm text-bone focus:border-accent font-mono focus:outline-none w-full min-h-[80px] resize-none"
                />
                <button 
                  onClick={handleAddFewShot}
                  disabled={!newFewShotPrompt.trim() || !newFewShotCode.trim()}
                  className="w-full bg-white/10 hover:bg-accent hover:text-void text-bone py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-1"
                >
                  Add Example
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(108, 99, 255, 0.5);
        }
      `}</style>
    </div>
  );
}
