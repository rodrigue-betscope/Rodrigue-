import { motion } from "motion/react";
import { TrendingUp, Flame, Shield, Trophy, Sparkles, Percent } from "lucide-react";

export default function FreeSection() {
  return (
    <div className="space-y-6">
      {/* Welcome Banner - Bento Box */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-6 md:p-8 shadow-xl"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/[0.03] rounded-full blur-3xl -mr-20 -mt-20" />
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold font-mono tracking-wider">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> ACCÈS PUBLIC LIBRE
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-black text-white tracking-tight uppercase leading-tight">
              ⚽ Espace Public & <span className="text-amber-500">Gratuit</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base max-w-xl leading-relaxed">
              Bienvenue sur <span className="text-amber-500 font-bold">BetScope Pro</span> ! Découvrez chaque jour notre meilleure opportunité de pari, calculée par nos modèles prédictifs standard.
            </p>
          </div>
          <div className="flex items-center justify-center p-4 rounded-2xl bg-zinc-800 border border-zinc-700/60 shadow-lg shrink-0">
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>
        </div>
      </motion.div>

      {/* Main Analysis Match - Bento Layout */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-400 text-xs font-mono font-bold tracking-widest uppercase">MATCH DU JOUR RECOMMANDÉ</span>
          </div>
          <span className="text-amber-500 text-xs font-bold font-mono bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 uppercase tracking-wide">
            PREMIER LEAGUE 🏴󠁧󠁢󠁥󠁮󠁧󠁿
          </span>
        </div>

        {/* Stadium Versus Display - Hero Bento Segment */}
        <div className="relative py-8 px-6 rounded-2xl bg-zinc-950 border border-zinc-800 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/5 via-transparent to-transparent opacity-60" />
          
          {/* Team 1: Man City */}
          <div className="relative flex flex-col items-center md:items-end text-center md:text-right flex-1 space-y-3 z-10">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 p-0.5 border border-zinc-700/80 shadow-md">
              <div className="w-full h-full bg-zinc-950 rounded-[14px] flex items-center justify-center font-display font-black text-xl text-sky-400 tracking-tighter">
                MCFC
              </div>
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-display font-bold text-white uppercase tracking-tight">Manchester City</h3>
              <p className="text-zinc-500 text-xs font-mono">Domicile • Forme : <span className="text-emerald-400 font-bold">85%</span></p>
            </div>
          </div>

          {/* VS Center */}
          <div className="relative flex flex-col items-center justify-center z-10">
            <div className="text-4xl md:text-5xl font-display font-black text-amber-500 mb-2 italic tracking-tighter bg-zinc-900/60 px-5 py-2.5 rounded-2xl border border-zinc-800">
              2 - 1
            </div>
            <p className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase font-mono">Score Estimé</p>
          </div>

          {/* Team 2: Liverpool */}
          <div className="relative flex flex-col items-center md:items-start text-center md:text-left flex-1 space-y-3 z-10">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 p-0.5 border border-zinc-700/80 shadow-md">
              <div className="w-full h-full bg-zinc-950 rounded-[14px] flex items-center justify-center font-display font-black text-xl text-red-500 tracking-tighter">
                LFC
              </div>
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-display font-bold text-white uppercase tracking-tight">Liverpool</h3>
              <p className="text-zinc-500 text-xs font-mono">Extérieur • Forme : <span className="text-zinc-400 font-bold">82%</span></p>
            </div>
          </div>
        </div>

        {/* Prediction Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 flex items-center gap-4 hover:border-zinc-700 transition duration-200">
            <div className="p-3.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/10">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Option Recommandée</p>
              <p className="text-base font-display font-extrabold text-white">Plus de 2.5 buts</p>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 flex items-center gap-4 hover:border-zinc-700 transition duration-200">
            <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Fiabilité Attendue</p>
              <p className="text-base font-display font-extrabold text-white">78%</p>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 flex items-center gap-4 hover:border-zinc-700 transition duration-200">
            <div className="p-3.5 rounded-xl bg-zinc-800 text-zinc-400 border border-zinc-700">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Indice de Confiance</p>
              <p className="text-base font-display font-extrabold text-white">Standard</p>
            </div>
          </div>
        </div>

        {/* Tactical Note Card */}
        <div className="bg-zinc-950/40 border border-zinc-800 rounded-2xl p-5 flex items-start gap-4">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/15 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest">Pourquoi cette option ?</h4>
            <p className="text-sm text-zinc-300 leading-relaxed font-sans">
              Les confrontations directes historiques entre ces deux géants de Premier League affichent une moyenne de 3.2 buts par rencontre. Compte tenu de la puissance offensive de Erling Haaland et Mohamed Salah, combinée à leurs défenses respectives encore en rodage, le scénario de buts multiples est hautement probable.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
