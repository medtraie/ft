
import { Sidebar } from "./Sidebar";
import LanguageSelector from "./LanguageSelector";
import { useAppContext } from "@/context/AppContext";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { settings } = useAppContext();
  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-cyan-400/20 to-indigo-400/20 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full blur-2xl animate-float" style={{ animationDelay: "2s" }} />
      </div>
      
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 lg:p-10 relative z-10">
        <div className="max-w-7xl mx-auto space-y-8">
          <header className="flex items-center justify-between glass-card border-white/40 shadow-xl px-8 py-6 rounded-3xl animate-in slide-in-from-top-4 duration-700">
            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                {settings.companyName}
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                Système Intelligent de Gestion Commerciale
              </p>
            </div>
            <div className="flex items-center gap-4 bg-white/50 p-2 rounded-2xl border border-white/60 shadow-inner">
              <LanguageSelector />
            </div>
          </header>
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">{children}</div>
        </div>
      </main>
    </div>
  );
}
