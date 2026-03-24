"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Header from "./components/Header";
import Footer from "./components/Footer";
import StarField from "./components/StarField";

/* ──────────────────────────────────────────────────────
   Animated code lines for the hero terminal effect
   ────────────────────────────────────────────────────── */
const codeLines = [
  { text: '> describe("A REST API for user auth")', color: "text-cyan-accent" },
  { text: "  analyzing requirements...", color: "text-ash" },
  { text: "  generating with GPT architecture...", color: "text-ash" },
  { text: '  ✓ created auth.controller.ts', color: "text-green-400" },
  { text: '  ✓ created auth.service.ts', color: "text-green-400" },
  { text: '  ✓ created auth.middleware.ts', color: "text-green-400" },
  { text: "  ✓ 3 files generated — 0 errors", color: "text-accent-bright" },
];

/* ──────────────────────────────────────────────────────
   Features data
   ────────────────────────────────────────────────────── */
const features = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
      </svg>
    ),
    title: "GPT Architecture",
    description:
      "Harness transformer-based neural networks purpose-built for code understanding. Our model grasps syntax, semantics, and intent — generating code that actually works.",
    gradient: "from-accent to-purple-500",
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
      </svg>
    ),
    title: "Prompt Engineering",
    description:
      "Precision-crafted prompts fine-tuned through thousands of iterations. Every instruction is optimized to extract maximum accuracy from the language model.",
    gradient: "from-cyan-accent to-blue-500",
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
      </svg>
    ),
    title: "Few-Shot Learning",
    description:
      "Supply just a handful of examples and watch the model generalize. Our few-shot pipeline adapts to your codebase style, patterns, and conventions instantly.",
    gradient: "from-violet-500 to-accent",
  },
];

/* ──────────────────────────────────────────────────────
   How-it-works steps
   ────────────────────────────────────────────────────── */
const steps = [
  {
    step: "01",
    title: "Describe Your Intent",
    description:
      "Write a natural-language prompt describing the code you need — an API endpoint, a React component, a database query, anything.",
    icon: "💬",
  },
  {
    step: "02",
    title: "AI Generates Code",
    description:
      "Our GPT-powered engine backed by Google Gemini interprets your prompt, applies few-shot context, and produces clean, idiomatic code.",
    icon: "⚡",
  },
  {
    step: "03",
    title: "Refine & Deploy",
    description:
      "Review the output, iterate with follow-up prompts, then ship production-ready code — in minutes instead of hours.",
    icon: "🚀",
  },
];

/* ──────────────────────────────────────────────────────
   Intersection Observer hook
   ────────────────────────────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/* ──────────────────────────────────────────────────────
   Typing Terminal Component
   ────────────────────────────────────────────────────── */
function TerminalBlock() {
  const [visibleLines, setVisibleLines] = useState(0);
  const { ref, inView } = useInView(0.3);

  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setVisibleLines((v) => {
        if (v >= codeLines.length) {
          clearInterval(interval);
          return v;
        }
        return v + 1;
      });
    }, 600);
    return () => clearInterval(interval);
  }, [inView]);

  return (
    <div ref={ref} className="w-full max-w-xl mx-auto lg:mx-0">
      <div className="glass rounded-xl overflow-hidden border border-white/5">
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
          <span className="w-3 h-3 rounded-full bg-red-500/80" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <span className="w-3 h-3 rounded-full bg-green-500/80" />
          <span className="ml-3 text-xs text-ash font-mono">codegen — terminal</span>
        </div>
        {/* Content */}
        <div className="p-5 font-mono text-sm leading-7 min-h-[240px]">
          {codeLines.slice(0, visibleLines).map((line, i) => (
            <div
              key={i}
              className={`${line.color} animate-fade-in-up`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {line.text}
            </div>
          ))}
          {visibleLines < codeLines.length && (
            <span className="inline-block w-2.5 h-5 bg-accent-bright animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════════════ */
export default function Home() {
  const heroRef = useInView(0.1);
  const featuresRef = useInView(0.1);
  const stepsRef = useInView(0.1);
  const ctaRef = useInView(0.2);

  return (
    <>
      <StarField />
      <Header />
      <main className="relative z-10">
        {/* ── HERO ──────────────────────────────────────── */}
        <section
          id="hero"
          className="relative min-h-screen flex items-center pt-24 pb-20"
        >
          {/* Radial gradient backdrop */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(108,99,255,0.08)_0%,transparent_70%)]" />

          <div
            ref={heroRef.ref}
            className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-16 items-center"
          >
            {/* Left: Copy */}
            <div className={`space-y-8 ${heroRef.inView ? "animate-fade-in-up" : "opacity-0"}`}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-accent-bright border border-accent/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-bright animate-pulse" />
                Powered by Google Gemini
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
                Build Code at the{" "}
                <span className="text-gradient">Speed of Thought</span>
              </h1>

              <p className="text-lg text-ash max-w-lg leading-relaxed">
                Describe what you need in plain English. Our AI understands your intent, leverages few-shot learning, and generates production-ready code — instantly.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link href="/dashboard" className="glow-button px-8 py-3.5 text-base font-semibold rounded-xl text-star cursor-pointer inline-block">
                  Start Generating →
                </Link>
                <button className="px-8 py-3.5 text-base font-medium rounded-xl border border-white/10 text-bone hover:bg-white/5 transition-all cursor-pointer">
                  View Demo
                </button>
              </div>

              {/* Social proof */}
              <div className="flex items-center gap-6 pt-4 text-sm text-ash">
                <div className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-accent-bright" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>GPT Architecture</span>
                </div>
                <span className="w-[1px] h-4 bg-white/10" />
                <span>Few-Shot Capable</span>
                <span className="w-[1px] h-4 bg-white/10" />
                <span>Gemini API</span>
              </div>
            </div>

            {/* Right: Terminal */}
            <div className={`${heroRef.inView ? "animate-fade-in-up-delay-2" : "opacity-0"}`}>
              <TerminalBlock />
            </div>
          </div>

          {/* Scroll hint */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ash text-xs">
            <span>scroll</span>
            <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1.5">
              <div className="w-1 h-2 rounded-full bg-accent-bright animate-bounce" />
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider" />

        {/* ── FEATURES ──────────────────────────────────── */}
        <section id="features" className="py-28">
          <div
            ref={featuresRef.ref}
            className="max-w-7xl mx-auto px-6"
          >
            <div className={`text-center mb-16 ${featuresRef.inView ? "animate-fade-in-up" : "opacity-0"}`}>
              <p className="text-sm uppercase tracking-widest text-accent-bright mb-3">
                Core Technology
              </p>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
                Intelligence Under the Hood
              </h2>
              <p className="mt-4 text-ash max-w-2xl mx-auto leading-relaxed">
                Three pillars of AI engineering come together to transform how you write code.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feat, i) => (
                <div
                  key={feat.title}
                  className={`group glass glass-hover rounded-2xl p-8 transition-all duration-500 ${
                    featuresRef.inView ? `animate-fade-in-up` : "opacity-0"
                  }`}
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  {/* Icon container */}
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.gradient} flex items-center justify-center text-star mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    {feat.icon}
                  </div>

                  <h3 className="text-xl font-semibold mb-3 text-bone group-hover:text-star transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-ash leading-relaxed">
                    {feat.description}
                  </p>

                  {/* Hover accent line */}
                  <div
                    className={`mt-6 h-[2px] w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${feat.gradient}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider" />

        {/* ── HOW IT WORKS ──────────────────────────────── */}
        <section id="how-it-works" className="py-28">
          <div
            ref={stepsRef.ref}
            className="max-w-7xl mx-auto px-6"
          >
            <div className={`text-center mb-16 ${stepsRef.inView ? "animate-fade-in-up" : "opacity-0"}`}>
              <p className="text-sm uppercase tracking-widest text-accent-bright mb-3">
                Workflow
              </p>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
                Three Steps. Zero Friction.
              </h2>
            </div>

            <div className="relative">
              {/* Connector line */}
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent -translate-y-1/2" />

              <div className="grid md:grid-cols-3 gap-8">
                {steps.map((s, i) => (
                  <div
                    key={s.step}
                    className={`relative glass glass-hover rounded-2xl p-8 text-center transition-all duration-500 ${
                      stepsRef.inView ? "animate-fade-in-up" : "opacity-0"
                    }`}
                    style={{ animationDelay: `${i * 0.2}s` }}
                  >
                    {/* Step number */}
                    <div className="text-6xl font-black text-accent/10 absolute top-4 right-6 select-none">
                      {s.step}
                    </div>

                    <div className="text-4xl mb-5">{s.icon}</div>
                    <h3 className="text-lg font-semibold text-bone mb-3">
                      {s.title}
                    </h3>
                    <p className="text-sm text-ash leading-relaxed">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider" />

        {/* ── ABOUT / TECH STACK ────────────────────────── */}
        <section id="about" className="py-28">
          <div className="max-w-7xl mx-auto px-6">
            <div className="glass rounded-3xl p-10 md:p-16 relative overflow-hidden">
              {/* Ambient glow */}
              <div className="absolute -top-32 -right-32 w-64 h-64 bg-accent/10 rounded-full blur-[100px]" />
              <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-cyan-accent/10 rounded-full blur-[100px]" />

              <div className="relative grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <p className="text-sm uppercase tracking-widest text-accent-bright mb-3">
                    The Engine
                  </p>
                  <h2 className="text-4xl font-bold tracking-tight mb-6">
                    Gemini Meets GPT
                  </h2>
                  <p className="text-ash leading-relaxed mb-6">
                    We combine Google&apos;s Gemini API with a GPT-based architecture tuned for code generation. Our prompt engineering layer shapes every request for maximum precision, while few-shot learning lets the model adapt to your project&apos;s unique conventions after just a couple of examples.
                  </p>
                  <ul className="space-y-3">
                    {[
                      "Transformer-based architecture optimized for code",
                      "Context-aware prompt chaining with Gemini",
                      "Adaptive few-shot examples per project",
                      "Real-time streaming code output",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-lunar">
                        <svg className="w-5 h-5 text-accent-bright mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tech visualization */}
                <div className="flex justify-center">
                  <div className="relative w-72 h-72">
                    {/* Orbiting circles */}
                    <div className="absolute inset-0 rounded-full border border-accent/10 animate-[spin_20s_linear_infinite]">
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent" />
                    </div>
                    <div className="absolute inset-6 rounded-full border border-cyan-accent/10 animate-[spin_15s_linear_infinite_reverse]">
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-accent" />
                    </div>
                    <div className="absolute inset-12 rounded-full border border-purple-500/10 animate-[spin_12s_linear_infinite]">
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-purple-500" />
                    </div>
                    {/* Center */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-cyan-accent flex items-center justify-center text-void font-bold text-xl shadow-lg shadow-accent/20 animate-[pulse-glow_3s_ease-in-out_infinite]">
                        AI
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────── */}
        <section className="py-28">
          <div
            ref={ctaRef.ref}
            className={`max-w-4xl mx-auto px-6 text-center ${ctaRef.inView ? "animate-fade-in-up" : "opacity-0"}`}
          >
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Ready to{" "}
              <span className="text-gradient">Ship Faster?</span>
            </h2>
            <p className="text-ash text-lg max-w-xl mx-auto mb-10 leading-relaxed">
              Join the next wave of developers who write code by describing it. No setup, no boilerplate — just results.
            </p>
            <Link href="/dashboard" className="glow-button px-10 py-4 text-lg font-semibold rounded-xl text-star cursor-pointer inline-block">
              Get Started — It&apos;s Free
            </Link>
            <p className="mt-5 text-sm text-ash">
              No credit card required. Start building in seconds.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
