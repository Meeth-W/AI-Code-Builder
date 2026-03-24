"use client";

import { useState } from "react";
import { Language } from "@/types/codegen";

interface PromptInputProps {
  onGenerate: (prompt: string, language: string, framework: string, temperature: number) => void;
  isGenerating: boolean;
  languages: Language[];
}

export default function PromptInput({ onGenerate, isGenerating, languages }: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("typescript");
  const [framework, setFramework] = useState("");
  const [temperature, setTemperature] = useState(0.7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    onGenerate(prompt, language, framework, temperature);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="glass rounded-xl p-4 border border-white/5 shadow-xl w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* Controls row */}
        <div className="flex flex-wrap items-center gap-3 mb-2">
          {/* Language Select */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-ash font-medium uppercase tracking-wider">Lang:</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-abyss border border-white/10 rounded-md px-2 py-1 text-sm text-bone focus:border-accent focus:outline-none transition-colors"
              disabled={isGenerating}
            >
              {languages.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {/* Framework Input */}
          <div className="flex items-center gap-2">
            <label className="text-xs text-ash font-medium uppercase tracking-wider">Frame:</label>
            <input
              type="text"
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              placeholder="e.g. React, Express (optional)"
              className="bg-abyss border border-white/10 rounded-md px-2 py-1 text-sm text-bone focus:border-accent focus:outline-none transition-colors w-40"
              disabled={isGenerating}
            />
          </div>

          {/* Temperature Slider */}
          <div className="flex items-center gap-2 ml-auto">
            <label className="text-xs text-ash font-medium uppercase tracking-wider" title="Creativity (0 = literal, 2 = creative)">
              Temp: {temperature.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-24 accent-accent"
              disabled={isGenerating}
            />
          </div>
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe the code you want to build... (Press Enter to submit, Shift+Enter for new line)"
            className="w-full bg-abyss/50 border border-white/5 rounded-lg p-3 pt-4 pb-12 text-bone placeholder:text-ash/50 focus:border-accent/50 focus:ring-1 focus:ring-accent/50 focus:outline-none transition-all resize-none min-h-[120px] shadow-inner"
            disabled={isGenerating}
          />

          {/* Submit Button */}
          <div className="absolute bottom-3 right-3">
            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md font-medium text-sm transition-all duration-300 ${
                !prompt.trim() || isGenerating
                  ? "bg-white/5 text-ash cursor-not-allowed"
                  : "bg-accent hover:bg-accent-bright text-void shadow-[0_0_15px_rgba(108,99,255,0.4)]"
              }`}
            >
              {isGenerating ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-void/20 border-t-void rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <span>Generate</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
