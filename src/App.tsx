/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, Sparkles, Activity, ShieldCheck, Cpu, Clock, Menu, X, Compass, Award 
} from "lucide-react";
import FreeSection from "./components/FreeSection";
import VipSection from "./components/VipSection";

export default function App() {
  const [activeMenu, setActiveMenu] = useState<"free" | "vip">("free");
  const [currentTime, setCurrentTime] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync simulated ticker clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans flex flex-col md:flex-row antialiased selection:bg-amber-500 selection:text-black">
      
      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/[0.015] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-zinc-800/[0.02] rounded-full blur-[100px]" />
      </div>

      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col w-72 bg-zinc-950 border-r border-zinc-900 shrink-0 z-10 relative">
        <div className="p-6 border-b border-zinc-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-black font-black text-xl shadow-lg shadow-amber-500/10">
              B
            </div>
            <div>
              <h1 className="text-xl font-display font-black tracking-tight text-white uppercase leading-none">BetScope <span className="text-amber-500">Pro</span></h1>
              <p className="text-[9px] font-mono text-zinc-550 tracking-widest font-bold uppercase mt-1">Intelligence Artificielle</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2.5">
          <span className="px-3 text-[9px] font-mono font-bold tracking-widest text-zinc-600 uppercase block mb-3">MENU PRINCIPAL</span>
          
          <button
            onClick={() => setActiveMenu("free")}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition cursor-pointer group ${
              activeMenu === "free"
                ? "bg-zinc-900 border border-zinc-800 text-amber-500 font-bold"
                : "text-zinc-400 hover:bg-zinc-900/50 hover:text-white border border-transparent"
            }`}
          >
            <div className="flex items-center gap-3">
              <Compass className={`w-5 h-5 transition ${activeMenu === "free" ? "text-amber-500" : "text-zinc-500 group-hover:text-amber-500"}`} />
              <span className="text-sm font-medium">⚽ Gratuit</span>
            </div>
            {activeMenu === "free" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />}
          </button>

          <button
            onClick={() => setActiveMenu("vip")}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition cursor-pointer group ${
              activeMenu === "vip"
                ? "bg-zinc-900 border border-zinc-800 text-amber-500 font-bold"
                : "text-zinc-400 hover:bg-zinc-900/50 hover:text-white border border-transparent"
            }`}
          >
            <div className="flex items-center gap-3">
              <Award className={`w-5 h-5 transition ${activeMenu === "vip" ? "text-amber-500" : "text-zinc-500 group-hover:text-amber-500"}`} />
              <span className="text-sm font-medium">👑 VIP Access</span>
            </div>
            {activeMenu === "vip" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />}
          </button>
        </nav>

        {/* Sidebar Footer Details */}
        <div className="p-4 border-t border-zinc-900 space-y-3.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {currentTime || "00:00:00 UTC"}
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              ONLINE
            </span>
          </div>

          <div className="p-3.5 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
              <Cpu className="w-3.5 h-3.5 animate-pulse" />
              <span>Système Actif</span>
            </div>
            <p className="text-[10px] text-zinc-500 font-mono leading-relaxed">
              Réseau prédictif Gemini en ligne à 100%. Algorithmes calibrés de manière déterministe.
            </p>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & NAVIGATION */}
      <header className="md:hidden flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-900 z-20 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-black text-base font-black shadow-md shadow-amber-500/10">
            B
          </div>
          <div>
            <span className="text-base font-display font-black tracking-tight text-white uppercase">BetScope <span className="text-amber-500">Pro</span></span>
            <span className="text-[8px] font-mono text-amber-500 ml-1.5 px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full font-bold">VIP ENGINE</span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white transition cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-zinc-950 border-b border-zinc-900 z-10 sticky top-[65px] overflow-hidden"
          >
            <div className="p-4 space-y-2">
              <button
                onClick={() => {
                  setActiveMenu("free");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition ${
                  activeMenu === "free"
                    ? "bg-zinc-900 text-amber-500 border border-zinc-800"
                    : "text-zinc-400 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Compass className="w-5 h-5" />
                  <span className="text-sm font-medium">⚽ Gratuit</span>
                </div>
                {activeMenu === "free" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
              </button>

              <button
                onClick={() => {
                  setActiveMenu("vip");
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition ${
                  activeMenu === "vip"
                    ? "bg-zinc-900 text-amber-500 border border-zinc-800"
                    : "text-zinc-400 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5" />
                  <span className="text-sm font-medium">👑 VIP Access</span>
                </div>
                {activeMenu === "vip" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-5xl mx-auto w-full z-10 relative">
        <AnimatePresence mode="wait">
          {activeMenu === "free" ? (
            <motion.div
              key="free"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <FreeSection />
            </motion.div>
          ) : (
            <motion.div
              key="vip"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <VipSection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

