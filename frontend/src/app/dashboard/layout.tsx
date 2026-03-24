import Link from "next/link";
import StarField from "../components/StarField";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-void text-star relative overflow-hidden">
      <StarField />
      
      {/* Slim Top Bar */}
      <header className="relative z-20 h-14 border-b border-white/5 glass flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-accent to-cyan-accent flex items-center justify-center text-void font-bold text-[10px] transition-transform group-hover:scale-110">
              AI
            </div>
            <span className="text-sm font-semibold tracking-tight text-star">
              Code<span className="text-accent-bright">Builder</span>
            </span>
          </Link>
          <div className="w-px h-4 bg-white/10 mx-2" />
          <span className="text-xs uppercase tracking-widest text-ash font-medium">Workspace</span>
        </div>

        <Link
          href="/"
          className="text-xs text-ash hover:text-star transition-colors flex items-center gap-1.5"
          title="Back to Landing Page"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Exit
        </Link>
      </header>

      {/* Main Workspace Area */}
      <main className="relative z-10 flex-1 flex overflow-hidden">
        {children}
      </main>
    </div>
  );
}
