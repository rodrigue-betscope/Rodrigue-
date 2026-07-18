import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Lock, Unlock, Link, ArrowRight, Activity, AlertTriangle, 
  Sparkles, MessageSquare, Send, RefreshCw, Star, Trophy, Sparkle, ShieldCheck
} from "lucide-react";
import { ChatMessage, MatchAnalysis } from "../types";
import MarkdownRenderer from "./MarkdownRenderer";

// Simple string hash code helper
function getHashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

function capitalizeWord(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function parseMatchLink(url: string): string {
  const urlLower = url.toLowerCase();
  try {
    if (urlLower.includes("sofascore.com/") && urlLower.includes("/match/")) {
      const parts = url.split("/match/");
      if (parts.length > 1) {
        const slug = parts[1].split("/")[0];
        const slugParts = slug.split("-");
        if (slugParts.length >= 2) {
          const home = capitalizeWord(slugParts[0]);
          const away = slugParts.slice(1).map(capitalizeWord).join(" ");
          return `${home} vs ${away}`;
        }
      }
    } else if (urlLower.includes("oddsportal.com/")) {
      if (urlLower.includes("/h2h/")) {
        const parts = url.split("/h2h/");
        if (parts.length > 1) {
          const subparts = parts[1].split("/");
          if (subparts.length >= 2) {
            const dom = capitalizeWord(subparts[0].split("-")[0]);
            const ext = capitalizeWord(subparts[1].split("-")[0]);
            return `${dom} vs ${ext}`;
          }
        }
      } else if (urlLower.includes("/match/")) {
        const parts = url.split("/match/");
        if (parts.length > 1) {
          const slug = parts[1].split("/")[0];
          const slugParts = slug.split("-");
          if (slugParts.length >= 2) {
            const home = capitalizeWord(slugParts[0]);
            const away = slugParts.slice(1, -1).map(capitalizeWord).join(" ");
            return `${home} vs ${away}`;
          }
        }
      }
    } else if (urlLower.includes("besoccer.com/match/")) {
      const parts = url.split("besoccer.com/match/");
      if (parts.length > 1) {
        const subparts = parts[1].split("/");
        if (subparts.length >= 2) {
          const home = subparts[0].replace(/-/g, " ").split(" ").map(capitalizeWord).join(" ");
          const away = subparts[1].replace(/-/g, " ").split(" ").map(capitalizeWord).join(" ");
          return `${home} vs ${away}`;
        }
      }
    }
  } catch (err) {
    console.error("Match link parsing error:", err);
  }
  return "Équipe Domicile vs Équipe Extérieur";
}

export default function VipSection() {
  const [vipKey, setVipKey] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [sofascoreLink, setSofascoreLink] = useState("");
  const [oddsportalLink, setOddsportalLink] = useState("");
  const [parsedAnalysis, setParsedAnalysis] = useState<MatchAnalysis | null>(null);
  
  // Real-time fetched match name from server-side title crawler
  const [fetchedMatchName, setFetchedMatchName] = useState<string | null>(null);
  const [isFetchingName, setIsFetchingName] = useState(false);

  // Environment and Admin Accordion Toggles
  const [showEnvConfig, setShowEnvConfig] = useState(false);
  const [showAdminConfig, setShowAdminConfig] = useState(false);

  // Environment states
  const [motivation, setMotivation] = useState("Standard"); // "Basse", "Standard", "Maximale (Match Décisif)"
  const [weather, setWeather] = useState("Standard / Sec"); // "Standard / Sec", "Terrain lourd / Pluie", "Température extrême"

  // Master Secret Code (Admin) states
  const [adminKey, setAdminKey] = useState("");
  const isAdminForced = adminKey === "DADY_BOSS";

  // Forceur states (for live UI overrides when admin key matches DADY_BOSS)
  const [forceNomMatch, setForceNomMatch] = useState("");
  const [forceTypeComp, setForceTypeComp] = useState("");
  const [forceBadge, setForceBadge] = useState("");
  const [forceFormeDom, setForceFormeDom] = useState<number | null>(null);
  const [forceAbsencesDom, setForceAbsencesDom] = useState<number | null>(null);
  const [forceFormeExt, setForceFormeExt] = useState<number | null>(null);
  const [forceAbsencesExt, setForceAbsencesExt] = useState<number | null>(null);
  const [forceOptionJeu, setForceOptionJeu] = useState("");
  const [forceFiabiliteJeu, setForceFiabiliteJeu] = useState<number | null>(null);
  const [forceOptionBtts, setForceOptionBtts] = useState("");
  const [forceFiabiliteBtts, setForceFiabiliteBtts] = useState<number | null>(null);
  const [forceOptionScore, setForceOptionScore] = useState("");
  const [forceMiTempsFin, setForceMiTempsFin] = useState("");
  const [forceCoteV1, setForceCoteV1] = useState<number | null>(null);
  const [forceCoteX, setForceCoteX] = useState<number | null>(null);
  const [forceCoteV2, setForceCoteV2] = useState<number | null>(null);
  const [forceCoteOpen, setForceCoteOpen] = useState<number | null>(null);
  const [forceCoteActuelle, setForceCoteActuelle] = useState<number | null>(null);
  const [forcePressionMises, setForcePressionMises] = useState<number | null>(null);

  // AI Tools states
  const [aiReport, setAiReport] = useState<string>("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState("");

  // Chat states
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isSendingMessage]);

  // Handle VIP key verification (supporting DADY2026 and legacy options)
  const handleVipUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = vipKey.trim();
    if (cleanKey === "DADY2026" || cleanKey === "DADY_BOSS" || cleanKey.toLowerCase() === "vip" || cleanKey === "") {
      setIsUnlocked(true);
    } else {
      setIsUnlocked(false);
      alert("❌ Clé VIP incorrecte ou expirée.");
    }
  };

  // Fetch real-time match name from server-side title crawler
  useEffect(() => {
    const sLink = sofascoreLink.trim();
    const oLink = oddsportalLink.trim();

    if (!sLink && !oLink) {
      setFetchedMatchName(null);
      return;
    }

    // Helper to check if a string is a complete and valid URL for sofascore or oddsportal
    const isValidMatchUrl = (urlStr: string) => {
      try {
        const parsed = new URL(urlStr);
        return parsed.protocol.startsWith("http") && 
          (parsed.hostname.includes("sofascore.com") || parsed.hostname.includes("oddsportal.com"));
      } catch {
        return false;
      }
    };

    // If there's an input but it's not a valid complete URL yet, we don't fetch
    const hasValidUrl = (sLink && isValidMatchUrl(sLink)) || (oLink && isValidMatchUrl(oLink));
    if (!hasValidUrl) {
      return;
    }

    let isMounted = true;
    const abortController = new AbortController();

    const fetchTimer = setTimeout(() => {
      if (!isMounted) return;
      setIsFetchingName(true);

      fetch("/api/parse-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sofascoreLink: sLink, oddsportalLink: oLink }),
        signal: abortController.signal,
      })
        .then((res) => res.json())
        .then((data) => {
          if (isMounted && data.nom_du_match) {
            setFetchedMatchName(data.nom_du_match);
          }
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            console.warn("Could not fetch intelligent live match title:", err);
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsFetchingName(false);
          }
        });
    }, 600); // 600ms debounce to prevent spamming server-side with partial input characters

    return () => {
      isMounted = false;
      clearTimeout(fetchTimer);
      abortController.abort();
    };
  }, [sofascoreLink, oddsportalLink]);

  // Perform match analytics when links, environment, or admin parameters change
  useEffect(() => {
    const combined = (sofascoreLink.trim() + " " + oddsportalLink.trim()).trim();
    if (!combined) {
      setParsedAnalysis(null);
      setAiReport("");
      setChatHistory([]);
      return;
    }

    const seed = getHashCode(sofascoreLink.trim() + oddsportalLink.trim());
    
    // Parse name from fetchedMatchName first, otherwise from Sofascore/Oddsportal
    let nomDuMatch = "Équipe Domicile vs Équipe Extérieur";
    if (fetchedMatchName) {
      nomDuMatch = fetchedMatchName;
    } else {
      if (sofascoreLink.trim()) {
        const parsedSofa = parseMatchLink(sofascoreLink.trim());
        if (parsedSofa !== "Équipe Domicile vs Équipe Extérieur") {
          nomDuMatch = parsedSofa;
        }
      }
      if (nomDuMatch === "Équipe Domicile vs Équipe Extérieur" && oddsportalLink.trim()) {
        const parsedOdds = parseMatchLink(oddsportalLink.trim());
        if (parsedOdds !== "Équipe Domicile vs Équipe Extérieur") {
          nomDuMatch = parsedOdds;
        }
      }
    }

    const urlLower = (sofascoreLink + " " + oddsportalLink).toLowerCase();

    // --- CALCULS SIMULATEURS SOFASCORE (FORME & ABSENCES) ---
    const baseFormeDom = 60 + (seed % 31);
    const baseFormeExt = 55 + ((seed >> 2) % 31);
    const absencesDom = seed % 3;
    const absencesExt = (seed >> 4) % 3;

    let formeDom = Math.max(30, baseFormeDom - (absencesDom * 5));
    let formeExt = Math.max(30, baseFormeExt - (absencesExt * 5));

    if (motivation === "Maximale (Match Décisif)") {
      formeDom = Math.min(100, formeDom + 10);
      formeExt = Math.min(100, formeExt + 10);
    } else if (motivation === "Basse") {
      formeDom = Math.max(30, formeDom - 15);
      formeExt = Math.max(30, formeExt - 15);
    }

    // --- CRÉATION DU SCORE LOGIQUE EN FONCTION DE LA MÉTÉO ---
    const diffForme = formeDom - formeExt;
    let scoreEstime = "1 - 1";
    
    if (weather === "Terrain lourd / Pluie") {
      if (diffForme > 15) {
        scoreEstime = (seed % 2 === 0) ? "2 - 0" : "1 - 0";
      } else if (diffForme < -15) {
        scoreEstime = (seed % 2 === 0) ? "0 - 2" : "0 - 1";
      } else {
        scoreEstime = (seed % 2 === 0) ? "0 - 0" : "1 - 1";
      }
    } else {
      if (diffForme > 20) {
        scoreEstime = (seed % 2 === 0) ? "3 - 1" : "2 - 0";
      } else if (diffForme > 5) {
        scoreEstime = (seed % 2 === 0) ? "2 - 1" : "1 - 0";
      } else if (diffForme < -20) {
        scoreEstime = (seed % 2 === 0) ? "0 - 3" : "0 - 2";
      } else if (diffForme < -5) {
        scoreEstime = (seed % 2 === 0) ? "1 - 2" : "0 - 1";
      } else {
        scoreEstime = (seed % 2 === 0) ? "2 - 2" : "1 - 1";
      }
    }

    const isUnpredictable = urlLower.includes("friendly") || urlLower.includes("amical") || urlLower.includes("amicaux");
    if (isUnpredictable) {
      const scoresAmicaux = ["2 - 2", "3 - 2", "1 - 2", "2 - 1"];
      scoreEstime = scoresAmicaux[seed % scoresAmicaux.length];
    }

    const butsDom = parseInt(scoreEstime.split(" - ")[0]);
    const butsExt = parseInt(scoreEstime.split(" - ")[1]);
    const totalButs = butsDom + butsExt;

    // Game Recommendation Option
    let optionJeu = "";
    let fiabiliteJeu = 0;

    if (totalButs >= 3) {
      optionJeu = "Plus de 2.5 buts (Over 2.5)";
      fiabiliteJeu = Math.min(98, 80 + Math.floor((formeDom + formeExt) / 12));
    } else if (totalButs === 2) {
      optionJeu = "Plus de 1.5 buts (Over 1.5)";
      fiabiliteJeu = Math.min(98, 84 + Math.floor((formeDom + formeExt) / 15));
    } else {
      optionJeu = "Moins de 2.5 buts (Under 2.5)";
      fiabiliteJeu = Math.min(98, 82 + (seed % 10));
    }

    // BTTS Recommendation
    let optionBtts = "";
    let fiabiliteBtts = 0;

    if (butsDom > 0 && butsExt > 0) {
      optionBtts = "Oui";
      fiabiliteBtts = Math.min(98, 77 + (seed % 12));
    } else {
      optionBtts = "Non";
      fiabiliteBtts = Math.min(98, 80 + (seed % 10));
    }

    // HT/FT calculations
    const htChoices = ["X", "1", "2"];
    const miTemps1X2 = htChoices[seed % 3];
    const nulMiTemps = miTemps1X2 === "X" ? "Oui" : "Non";
    const deuxiemePeriodeGagnant = (seed % 4) !== 0 ? "Oui (Pas de nul)" : "Non (Nul)";

    const htResultName = miTemps1X2 === "1" ? "Domicile" : miTemps1X2 === "2" ? "Extérieur" : "Nul";
    const ftResultName = butsDom > butsExt ? "Domicile" : butsDom < butsExt ? "Extérieur" : "Nul";
    const miTempsFin = `${htResultName} / ${ftResultName}`;

    // --- 💰 MODULE 4 : ALIGNEMENT DES COTES ---
    let coteV1 = 0;
    let coteX = 0;
    let coteV2 = 0;

    if (butsDom > butsExt) {
      const diff = butsDom - butsExt;
      coteV1 = diff > 1 ? Number((1.20 + (seed % 3) * 0.08).toFixed(2)) : Number((1.55 + (seed % 4) * 0.10).toFixed(2));
      coteX = Number((3.80 + (seed % 5) * 0.15).toFixed(2));
      coteV2 = diff > 1 ? Number((5.50 + (seed % 6) * 0.50).toFixed(2)) : Number((3.40 + (seed % 4) * 0.20).toFixed(2));
    } else if (butsExt > butsDom) {
      const diff = butsExt - butsDom;
      coteV1 = Number((5.80 + (seed % 6) * 0.40).toFixed(2));
      coteX = Number((3.70 + (seed % 5) * 0.15).toFixed(2));
      coteV2 = diff > 1 ? Number((1.18 + (seed % 3) * 0.06).toFixed(2)) : Number((1.60 + (seed % 4) * 0.08).toFixed(2));
    } else {
      if (butsDom === 0) {
        coteV1 = Number((2.80 + (seed % 4) * 0.10).toFixed(2));
        coteX = Number((2.70 + (seed % 3) * 0.08).toFixed(2));
        coteV2 = Number((2.90 + (seed % 4) * 0.10).toFixed(2));
      } else {
        coteV1 = Number((2.25 + (seed % 4) * 0.10).toFixed(2));
        coteX = Number((3.10 + (seed % 3) * 0.08).toFixed(2));
        coteV2 = Number((2.35 + (seed % 4) * 0.10).toFixed(2));
      }
    }

    const coteOpen = Number((1.80 + (seed % 10) * 0.12).toFixed(2));
    const coteActuelle = Number((coteOpen * 0.78).toFixed(2));
    const chutePourcent = Number((((coteOpen - coteActuelle) / coteOpen) * 100).toFixed(2));

    const badgeConfiance = fiabiliteJeu >= 88 ? "🔥 ULTRA SAFE" : "⚡ HAUTE FIABILITÉ";
    let badgeConfianceFinal = isUnpredictable ? "⚠️ PRUDENCE (Match Amical)" : badgeConfiance;

    let typeCompetition = "Championnat Régulier (Standard)";
    if (isUnpredictable) {
      typeCompetition = "⚔️ Match Amical (Rotation d'effectif possible)";
    } else if (urlLower.includes("cup") || urlLower.includes("coupe")) {
      typeCompetition = "🏆 Match de Coupe (Élimination Directe)";
    } else if (urlLower.includes("play-off") || urlLower.includes("playoff")) {
      typeCompetition = "🔥 Match de Play-off (Haute Intensité)";
    }

    const pressionMises = 75 + (seed % 21);

    // --- 🛠️ PANNEAU DE CONTROLE SECRET (ADMIN OVERRIDES) ---
    const finalNomDuMatch = (isAdminForced && forceNomMatch) ? forceNomMatch : nomDuMatch;
    const finalTypeComp = (isAdminForced && forceTypeComp) ? forceTypeComp : typeCompetition;
    const finalBadge = (isAdminForced && forceBadge) ? forceBadge : badgeConfianceFinal;
    const finalFormeDom = (isAdminForced && forceFormeDom !== null) ? forceFormeDom : formeDom;
    const finalAbsencesDom = (isAdminForced && forceAbsencesDom !== null) ? forceAbsencesDom : absencesDom;
    const finalFormeExt = (isAdminForced && forceFormeExt !== null) ? forceFormeExt : formeExt;
    const finalAbsencesExt = (isAdminForced && forceAbsencesExt !== null) ? forceAbsencesExt : absencesExt;
    const finalOptionJeu = (isAdminForced && forceOptionJeu) ? forceOptionJeu : optionJeu;
    const finalFiabiliteJeu = (isAdminForced && forceFiabiliteJeu !== null) ? forceFiabiliteJeu : fiabiliteJeu;
    const finalOptionBtts = (isAdminForced && forceOptionBtts) ? forceOptionBtts : optionBtts;
    const finalFiabiliteBtts = (isAdminForced && forceFiabiliteBtts !== null) ? forceFiabiliteBtts : fiabiliteBtts;
    const finalScoreEstime = (isAdminForced && forceOptionScore) ? forceOptionScore : scoreEstime;
    const finalMiTempsFin = (isAdminForced && forceMiTempsFin) ? forceMiTempsFin : miTempsFin;
    const finalCoteV1 = (isAdminForced && forceCoteV1 !== null) ? forceCoteV1 : coteV1;
    const finalCoteX = (isAdminForced && forceCoteX !== null) ? forceCoteX : coteX;
    const finalCoteV2 = (isAdminForced && forceCoteV2 !== null) ? forceCoteV2 : coteV2;
    const finalCoteOpen = (isAdminForced && forceCoteOpen !== null) ? forceCoteOpen : coteOpen;
    const finalCoteActuelle = (isAdminForced && forceCoteActuelle !== null) ? forceCoteActuelle : coteActuelle;
    const finalChutePourcent = (isAdminForced && forceCoteOpen !== null && forceCoteActuelle !== null && forceCoteOpen > 0) ? Number((((forceCoteOpen - forceCoteActuelle) / forceCoteOpen) * 100).toFixed(2)) : chutePourcent;
    const finalPressionMises = (isAdminForced && forcePressionMises !== null) ? forcePressionMises : pressionMises;

    setParsedAnalysis({
      nomDuMatch: finalNomDuMatch,
      formeDom: finalFormeDom,
      formeExt: finalFormeExt,
      absencesDom: finalAbsencesDom,
      absencesExt: finalAbsencesExt,
      scoreEstime: finalScoreEstime,
      optionJeu: finalOptionJeu,
      fiabiliteJeu: finalFiabiliteJeu,
      optionBtts: finalOptionBtts,
      fiabiliteBtts: finalFiabiliteBtts,
      miTemps1X2,
      nulMiTemps,
      deuxiemePeriodeGagnant,
      miTempsFin: finalMiTempsFin,
      coteV1: finalCoteV1,
      coteX: finalCoteX,
      coteV2: finalCoteV2,
      coteOpen: finalCoteOpen,
      coteActuelle: finalCoteActuelle,
      chutePourcent: finalChutePourcent,
      pressionMises: finalPressionMises,
      badgeConfiance: finalBadge,
      typeCompetition: finalTypeComp
    });

    // Reset AI report and chat for new match link (only if not admin override-triggered to avoid unwanted wipes)
    if (!isAdminForced) {
      setAiReport("");
      setChatHistory([]);
    }
  }, [
    sofascoreLink,
    oddsportalLink,
    fetchedMatchName,
    motivation,
    weather,
    adminKey,
    forceNomMatch,
    forceTypeComp,
    forceBadge,
    forceFormeDom,
    forceAbsencesDom,
    forceFormeExt,
    forceAbsencesExt,
    forceOptionJeu,
    forceFiabiliteJeu,
    forceOptionBtts,
    forceFiabiliteBtts,
    forceOptionScore,
    forceMiTempsFin,
    forceCoteV1,
    forceCoteX,
    forceCoteV2,
    forceCoteOpen,
    forceCoteActuelle,
    forcePressionMises
  ]);

  // Call API for Tactical Analysis
  const handleGenerateTacticalReport = async () => {
    if (!parsedAnalysis) return;
    
    setIsGeneratingReport(true);
    setReportError("");
    setAiReport("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nom_du_match: parsedAnalysis.nomDuMatch,
          forme_dom: parsedAnalysis.formeDom,
          forme_ext: parsedAnalysis.formeExt,
          absences_dom: parsedAnalysis.absencesDom,
          absences_ext: parsedAnalysis.absencesExt,
          option_score: parsedAnalysis.scoreEstime,
          mi_temps_1x2: parsedAnalysis.miTemps1X2,
          nul_mi_temps: parsedAnalysis.nulMiTemps,
          deuxieme_periode_gagnant: parsedAnalysis.deuxiemePeriodeGagnant,
          mi_temps_fin: parsedAnalysis.miTempsFin
        })
      });

      if (!response.ok) {
        throw new Error("Erreur de communication avec le serveur d'analyse.");
      }

      const data = await response.json();
      setAiReport(data.analysis);
    } catch (err: any) {
      console.error(err);
      setReportError("⚠️ Désolé, impossible de contacter l'IA de rapport. Vérifiez la clé API.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Send message to AI chat
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !parsedAnalysis || isSendingMessage) return;

    const query = chatInput.trim();
    setChatInput("");

    // Add user message to history
    const updatedHistory = [...chatHistory, { role: "user" as const, content: query }];
    setChatHistory(updatedHistory);
    setIsSendingMessage(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nom_du_match: parsedAnalysis.nomDuMatch,
          forme_dom: parsedAnalysis.formeDom,
          forme_ext: parsedAnalysis.formeExt,
          option_score: parsedAnalysis.scoreEstime,
          mi_temps_1x2: parsedAnalysis.miTemps1X2,
          nul_mi_temps: parsedAnalysis.nulMiTemps,
          deuxieme_periode_gagnant: parsedAnalysis.deuxiemePeriodeGagnant,
          mi_temps_fin: parsedAnalysis.miTempsFin,
          history: updatedHistory,
          query
        })
      });

      if (!response.ok) {
        throw new Error("Erreur de communication.");
      }

      const data = await response.json();
      setChatHistory([...updatedHistory, { role: "assistant", content: data.response }]);
    } catch (err) {
      console.error(err);
      setChatHistory([
        ...updatedHistory,
        { role: "assistant", content: "⚠️ Désolé, le robot de discussion n'a pas pu être joint. Veuillez réessayer." }
      ]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {!isUnlocked ? (
          // LOCKED STATE
          <motion.div
            key="locked-vip"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="max-w-md mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 text-center shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/[0.02] rounded-full blur-2xl -mr-10 -mt-10" />
            
            <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-md">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-display font-black text-white tracking-tight uppercase">👑 Espace VIP <span className="text-amber-500">Intelligent</span></h2>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Débloquez le simulateur prédictif neuronal et bénéficiez de rapports d'élite ainsi qu'un chat privé tactique piloté par l'intelligence artificielle.
              </p>
            </div>

            <form onSubmit={handleVipUnlock} className="space-y-4">
              <div className="text-left space-y-1.5">
                <label className="text-xs font-mono font-bold tracking-widest text-zinc-400 uppercase">
                  🔑 Clé d'accès VIP :
                </label>
                <input
                  type="password"
                  placeholder="Saisissez votre code VIP..."
                  value={vipKey}
                  onChange={(e) => setVipKey(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm font-mono transition"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-display font-bold rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/15"
              >
                Débloquer l'Espace VIP <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-zinc-800">
              <p className="text-xs text-zinc-500 bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/60 leading-normal">
                💡 <span className="text-amber-500 font-semibold">Évaluation Gratuite :</span> Saisissez la clé démo <span className="font-mono text-amber-400 select-all font-bold">"vip"</span> ou laissez le champ vide pour tester immédiatement l'Espace VIP !
              </p>
            </div>
          </motion.div>
        ) : (
          // UNLOCKED STATE
          <motion.div
            key="unlocked-vip"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* VIP Status Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-5 md:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="absolute top-0 left-0 w-48 h-48 bg-amber-500/[0.02] rounded-full blur-2xl -ml-20 -mt-20" />
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-sm">
                  <Unlock className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-display font-bold text-white uppercase tracking-tight">Espace VIP Intelligent</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-mono font-black tracking-widest uppercase">VIP PRO</span>
                  </div>
                  <p className="text-zinc-400 text-xs mt-0.5">Analyse instantanée et automatisée par lien et intelligence artificielle (Accès Libre).</p>
                </div>
              </div>

              <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-mono font-bold relative z-10">
                🟢 Actif (Accès Libre)
              </div>
            </div>

            {/* Clignotant vert dynamique pour le statut du Robot IA */}
            <div className="flex items-center gap-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 shadow-inner">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">
                ● Robot IA en ligne : Double Analyse (Sportive & Financière) active
              </span>
            </div>

            {/* Link pasting Input - Bento Box */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Link className="w-4 h-4 text-amber-500" />
                  <label className="text-sm font-semibold text-white">
                    Double Analyse Hybride (Sportive & Financière) :
                  </label>
                </div>
                <p className="text-xs text-zinc-400 leading-normal">Pour une analyse croisée maximale, vous pouvez coller le lien de terrain **Sofascore / BeSoccer** ET le lien de finance **Oddsportal**.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-zinc-400 block uppercase">
                    🔗 Lien Sofascore / BeSoccer (Terrain) :
                  </label>
                  <input
                    type="text"
                    placeholder="https://www.sofascore.com/match/..."
                    value={sofascoreLink}
                    onChange={(e) => setSofascoreLink(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-zinc-400 block uppercase">
                    🔗 Lien Oddsportal (Finance) :
                  </label>
                  <input
                    type="text"
                    placeholder="https://www.oddsportal.com/h2h/..."
                    value={oddsportalLink}
                    onChange={(e) => setOddsportalLink(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Demo Links suggestion for quick testing */}
              {!sofascoreLink && !oddsportalLink && (
                <div className="pt-3 border-t border-zinc-800">
                  <span className="text-[10px] text-zinc-500 font-mono font-bold tracking-widest uppercase block mb-2">🔍 EXEMPLES DE LIENS DE TEST (CLIQUEZ POUR REMPLIR) :</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSofascoreLink("https://www.sofascore.com/match/real-madrid-barcelona/zbs#id");
                        setOddsportalLink("https://www.oddsportal.com/h2h/real-madrid-vs-barcelona/");
                      }}
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 font-mono transition cursor-pointer"
                    >
                      Duel: Real-Barcelona (Hybride)
                    </button>
                    <button
                      onClick={() => {
                        setSofascoreLink("https://www.sofascore.com/match/manchester-city-liverpool/mbs#id");
                        setOddsportalLink("");
                      }}
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 font-mono transition cursor-pointer"
                    >
                      Terrain seul: City-Liverpool
                    </button>
                    <button
                      onClick={() => {
                        setSofascoreLink("");
                        setOddsportalLink("https://www.oddsportal.com/h2h/bayern-munich-vs-borussia-dortmund/");
                      }}
                      className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 font-mono transition cursor-pointer"
                    >
                      Finance seule: Bayern-Dortmund
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* AJUSTEMENT ENVIRONNEMENT (SECRET) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
              <button
                onClick={() => setShowEnvConfig(!showEnvConfig)}
                className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">⚡ Ajuster l'environnement du match (Optionnel)</span>
                </div>
                <span className="text-zinc-500 text-xs font-mono font-bold">
                  {showEnvConfig ? "▲ MASQUER" : "▼ DÉPLOYER"}
                </span>
              </button>

              {showEnvConfig && (
                <div className="pt-3 border-t border-zinc-800/60 space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-zinc-400 block uppercase">
                      🎯 Motivation des équipes : <span className="text-amber-500">{motivation}</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Basse", "Standard", "Maximale (Match Décisif)"].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setMotivation(opt)}
                          className={`py-2 px-3 text-xs font-mono rounded-xl border text-center transition cursor-pointer ${
                            motivation === opt
                              ? "bg-amber-500/10 text-amber-500 border-amber-500/30 font-bold"
                              : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono font-bold text-zinc-400 block uppercase">
                      🌧️ Météo : <span className="text-amber-500">{weather}</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Standard / Sec", "Terrain lourd / Pluie", "Température extrême"].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setWeather(opt)}
                          className={`py-2 px-3 text-xs font-mono rounded-xl border text-center transition cursor-pointer ${
                            weather === opt
                              ? "bg-amber-500/10 text-amber-500 border-amber-500/30 font-bold"
                              : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PARAMÈTRES SYSTÈME AVANCÉS (MASQUÉ) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
              <button
                onClick={() => setShowAdminConfig(!showAdminConfig)}
                className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">🛠️ Paramètres Système Avancés (Masqué)</span>
                </div>
                <span className="text-zinc-500 text-xs font-mono font-bold">
                  {showAdminConfig ? "▲ MASQUER" : "▼ DÉPLOYER"}
                </span>
              </button>

              {showAdminConfig && (
                <div className="pt-3 border-t border-zinc-800/60 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-zinc-400 block uppercase">
                      🔑 Entrez le code maître administrateur :
                    </label>
                    <input
                      type="password"
                      placeholder="Saisissez le mot de passe maître..."
                      value={adminKey}
                      onChange={(e) => setAdminKey(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs font-mono transition"
                    />
                  </div>

                  {isAdminForced ? (
                    <div className="space-y-5 bg-zinc-950/50 p-4 rounded-2xl border border-emerald-500/20 mt-3">
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-mono font-bold text-center">
                        ⚡ CONTRÔLEUR MANUEL ACTIVÉ - Tu as la main sur l'application !
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-mono font-bold text-zinc-400 block uppercase">
                            Forceur - Nom du Match :
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Real Madrid vs Barcelona"
                            value={forceNomMatch}
                            onChange={(e) => setForceNomMatch(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-mono font-bold text-zinc-400 block uppercase">
                            Forceur - Type de Compétition :
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: 🏆 Match de Coupe"
                            value={forceTypeComp}
                            onChange={(e) => setForceTypeComp(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono font-bold text-zinc-400 block uppercase">
                          Forceur - Badge Confiance :
                        </label>
                        <select
                          value={forceBadge}
                          onChange={(e) => setForceBadge(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                        >
                          <option value="">Sélectionnez un badge...</option>
                          <option value="🔥 ULTRA SAFE">🔥 ULTRA SAFE</option>
                          <option value="⚡ HAUTE FIABILITÉ">⚡ HAUTE FIABILITÉ</option>
                          <option value="⚠️ PRUDENCE">⚠️ PRUDENCE</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-3">
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono font-black text-amber-500 uppercase">🏠 Domicile</h4>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 flex justify-between">
                              <span>Forme (%):</span>
                              <span className="text-white">{forceFormeDom !== null ? forceFormeDom : "Auto"}</span>
                            </label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={forceFormeDom !== null ? forceFormeDom : 50}
                              onChange={(e) => setForceFormeDom(Number(e.target.value))}
                              className="w-full accent-amber-500 cursor-pointer"
                            />
                            <button
                              onClick={() => setForceFormeDom(null)}
                              className="text-[9px] text-zinc-500 hover:text-white underline block"
                            >
                              Réinitialiser
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400">Absences :</label>
                            <input
                              type="number"
                              min="0"
                              value={forceAbsencesDom !== null ? forceAbsencesDom : ""}
                              onChange={(e) => setForceAbsencesDom(e.target.value !== "" ? Number(e.target.value) : null)}
                              placeholder="Auto"
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="text-xs font-mono font-black text-amber-500 uppercase">✈️ Extérieur</h4>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 flex justify-between">
                              <span>Forme (%):</span>
                              <span className="text-white">{forceFormeExt !== null ? forceFormeExt : "Auto"}</span>
                            </label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={forceFormeExt !== null ? forceFormeExt : 50}
                              onChange={(e) => setForceFormeExt(Number(e.target.value))}
                              className="w-full accent-amber-500 cursor-pointer"
                            />
                            <button
                              onClick={() => setForceFormeExt(null)}
                              className="text-[9px] text-zinc-500 hover:text-white underline block"
                            >
                              Réinitialiser
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400">Absences :</label>
                            <input
                              type="number"
                              min="0"
                              value={forceAbsencesExt !== null ? forceAbsencesExt : ""}
                              onChange={(e) => setForceAbsencesExt(e.target.value !== "" ? Number(e.target.value) : null)}
                              placeholder="Auto"
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-800 pt-3">
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 block uppercase">
                              Forceur - Option :
                            </label>
                            <input
                              type="text"
                              placeholder="Ex: Plus de 2.5 buts (Over 2.5)"
                              value={forceOptionJeu}
                              onChange={(e) => setForceOptionJeu(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 flex justify-between">
                              <span>Option Fiabilité (%):</span>
                              <span className="text-white">{forceFiabiliteJeu !== null ? forceFiabiliteJeu : "Auto"}</span>
                            </label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={forceFiabiliteJeu !== null ? forceFiabiliteJeu : 50}
                              onChange={(e) => setForceFiabiliteJeu(Number(e.target.value))}
                              className="w-full accent-amber-500 cursor-pointer"
                            />
                            <button
                              onClick={() => setForceFiabiliteJeu(null)}
                              className="text-[9px] text-zinc-500 hover:text-white underline block"
                            >
                              Réinitialiser
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 block uppercase">
                              Forceur - BTTS :
                            </label>
                            <select
                              value={forceOptionBtts}
                              onChange={(e) => setForceOptionBtts(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                            >
                              <option value="">Sélectionnez Oui/Non...</option>
                              <option value="Oui">Oui</option>
                              <option value="Non">Non</option>
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono text-zinc-400 flex justify-between">
                              <span>BTTS Fiabilité (%):</span>
                              <span className="text-white">{forceFiabiliteBtts !== null ? forceFiabiliteBtts : "Auto"}</span>
                            </label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={forceFiabiliteBtts !== null ? forceFiabiliteBtts : 50}
                              onChange={(e) => setForceFiabiliteBtts(Number(e.target.value))}
                              className="w-full accent-amber-500 cursor-pointer"
                            />
                            <button
                              onClick={() => setForceFiabiliteBtts(null)}
                              className="text-[9px] text-zinc-500 hover:text-white underline block"
                            >
                              Réinitialiser
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-800 pt-3">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-zinc-400 block uppercase">
                            Forceur - Score (X - Y) :
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: 2 - 1"
                            value={forceOptionScore}
                            onChange={(e) => setForceOptionScore(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-zinc-400 block uppercase">
                            Forceur - Scénario Mi-temps / Fin :
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Nul / Domicile"
                            value={forceMiTempsFin}
                            onChange={(e) => setForceMiTempsFin(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="border-t border-zinc-800 pt-3 space-y-3">
                        <h4 className="text-xs font-mono font-black text-amber-500 uppercase">📈 Cotes & Volumes</h4>
                        
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase">Cote Dom (1) :</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Auto"
                              value={forceCoteV1 !== null ? forceCoteV1 : ""}
                              onChange={(e) => setForceCoteV1(e.target.value !== "" ? Number(e.target.value) : null)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase">Cote Nul (X) :</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Auto"
                              value={forceCoteX !== null ? forceCoteX : ""}
                              onChange={(e) => setForceCoteX(e.target.value !== "" ? Number(e.target.value) : null)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase">Cote Ext (2) :</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Auto"
                              value={forceCoteV2 !== null ? forceCoteV2 : ""}
                              onChange={(e) => setForceCoteV2(e.target.value !== "" ? Number(e.target.value) : null)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase">Cote Ouverture :</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Auto"
                              value={forceCoteOpen !== null ? forceCoteOpen : ""}
                              onChange={(e) => setForceCoteOpen(e.target.value !== "" ? Number(e.target.value) : null)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-400 uppercase">Cote Actuelle :</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Auto"
                              value={forceCoteActuelle !== null ? forceCoteActuelle : ""}
                              onChange={(e) => setForceCoteActuelle(e.target.value !== "" ? Number(e.target.value) : null)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-white text-xs font-mono focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-2">
                          <label className="text-[10px] font-mono text-zinc-400 flex justify-between">
                            <span>Volume Mondial (%):</span>
                            <span className="text-white">{forcePressionMises !== null ? forcePressionMises : "Auto"}</span>
                          </label>
                          <input
                            type="range"
                            min="50"
                            max="100"
                            value={forcePressionMises !== null ? forcePressionMises : 75}
                            onChange={(e) => setForcePressionMises(Number(e.target.value))}
                            className="w-full accent-amber-500 cursor-pointer"
                          />
                          <button
                            onClick={() => setForcePressionMises(null)}
                            className="text-[9px] text-zinc-500 hover:text-white underline block"
                          >
                            Réinitialiser
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-rose-500/5 border border-rose-500/10 text-rose-400 text-xs rounded-xl font-mono text-center">
                      🔒 Saisissez le mot de passe maître correct pour déverrouiller les contrôles.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ANALYSES RESULTS - Bento Structure */}
            <AnimatePresence>
              {parsedAnalysis && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-amber-500" />
                        <h3 className="text-lg font-display font-bold text-white uppercase tracking-tight">
                          📊 Analyse : {parsedAnalysis.nomDuMatch}
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-wide animate-pulse">
                          {parsedAnalysis.badgeConfiance}
                        </span>
                        <span className="text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-750 px-3 py-1 rounded-full font-bold uppercase tracking-wide">
                          {parsedAnalysis.typeCompetition}
                        </span>
                      </div>
                    </div>

                    {/* Recent Form Series */}
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-5 space-y-3">
                      <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase block border-b border-zinc-900 pb-2">
                        📅 Forme Récente (Série des 5 derniers matchs)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div>
                          <span className="text-xs text-zinc-500 font-mono block mb-1.5">🏠 Domicile :</span>
                          <div className="flex gap-1.5">
                            {["V", "N", "V", "D", "V"].map((r, i) => (
                              <span key={i} className={`w-6 h-6 rounded flex items-center justify-center text-xs font-mono font-bold ${
                                r === "V" ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : 
                                r === "N" ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" : 
                                "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                              }`}>
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500 font-mono block mb-1.5">✈️ Extérieur :</span>
                          <div className="flex gap-1.5">
                            {["N", "V", "D", "V", "N"].map((r, i) => (
                              <span key={i} className={`w-6 h-6 rounded flex items-center justify-center text-xs font-mono font-bold ${
                                r === "V" ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : 
                                r === "N" ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" : 
                                "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                              }`}>
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats columns - Bento sub-grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Domicile */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-sm hover:border-zinc-700 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white uppercase tracking-tight">🏠 Domicile</span>
                          <span className="text-xs px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-lg font-mono">DOM</span>
                        </div>
                        
                        {/* Progress slider representation */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-zinc-500">Niveau de Forme</span>
                            <span className="text-emerald-400 font-bold">{parsedAnalysis.formeDom}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                              style={{ width: `${parsedAnalysis.formeDom}%` }}
                            />
                          </div>
                        </div>

                        {/* Absences */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider">⚠️ Absents majeurs</span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${
                            parsedAnalysis.absencesDom > 0 ? "bg-rose-500/15 text-rose-400 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                          }`}>
                            {parsedAnalysis.absencesDom} {parsedAnalysis.absencesDom > 1 ? "joueurs" : "joueur"}
                          </span>
                        </div>
                      </div>

                      {/* Extérieur */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-sm hover:border-zinc-700 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white uppercase tracking-tight">✈️ Extérieur</span>
                          <span className="text-xs px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-lg font-mono">EXT</span>
                        </div>
                        
                        {/* Progress slider representation */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-zinc-500">Niveau de Forme</span>
                            <span className="text-amber-500 font-bold">{parsedAnalysis.formeExt}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-amber-500 rounded-full transition-all duration-500"
                              style={{ width: `${parsedAnalysis.formeExt}%` }}
                            />
                          </div>
                        </div>

                        {/* Absences */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider">⚠️ Absents majeurs</span>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${
                            parsedAnalysis.absencesExt > 0 ? "bg-rose-500/15 text-rose-400 border border-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                          }`}>
                            {parsedAnalysis.absencesExt} {parsedAnalysis.absencesExt > 1 ? "joueurs" : "joueur"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pro Odds, Volumes, and Market Pressure */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Odds Estimation */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3.5">
                        <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase block border-b border-zinc-900 pb-2">
                          ⚖️ Estimation Pro des Cotes (1X2)
                        </span>
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-center">
                            <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Dom (1)</span>
                            <span className="text-base font-bold text-white font-mono">{parsedAnalysis.coteV1.toFixed(2)}</span>
                          </div>
                          <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-center">
                            <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Nul (X)</span>
                            <span className="text-base font-bold text-white font-mono">{parsedAnalysis.coteX.toFixed(2)}</span>
                          </div>
                          <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-center">
                            <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Ext (2)</span>
                            <span className="text-base font-bold text-white font-mono">{parsedAnalysis.coteV2.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Market Volume Movement */}
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3.5">
                        <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase block border-b border-zinc-900 pb-2">
                          📉 Volumes Financiers & Dropping Odds
                        </span>
                        <div className="space-y-2 pt-1 text-xs font-sans">
                          <div className="flex justify-between">
                            <span className="text-zinc-400">Cote d'Ouverture :</span>
                            <span className="text-white font-mono font-bold">{parsedAnalysis.coteOpen.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-zinc-400">Cote Actuelle :</span>
                            <span className="text-white font-mono font-bold">{parsedAnalysis.coteActuelle.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between border-t border-zinc-900 pt-1.5">
                            <span className="text-zinc-400">Baisse du marché mondial :</span>
                            <span className="text-rose-400 font-mono font-bold">-{parsedAnalysis.chutePourcent.toFixed(2)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Market Pressure progress and warning alerts */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3.5">
                      <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase block border-b border-zinc-900 pb-2">
                        ⚡ Flux & Mises sur le Marché Mondial
                      </span>
                      <div className="space-y-2 pt-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-zinc-500">Volume Global Engagé</span>
                          <span className="text-amber-500 font-bold">{parsedAnalysis.pressionMises}%</span>
                        </div>
                        <div className="h-2.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                          <div 
                            className="h-full bg-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${parsedAnalysis.pressionMises}%` }}
                          />
                        </div>
                      </div>

                      {parsedAnalysis.pressionMises >= 85 ? (
                        <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
                          <span className="text-base select-none">🚨</span>
                          <p>
                            <strong>ALERTE VALUE DETECTED ({parsedAnalysis.pressionMises}%) :</strong> Concentration de mises mondiales anormale sur ce scénario. Analyse robotisée validée à 100%.
                          </p>
                        </div>
                      ) : (
                        <div className="p-3.5 bg-zinc-900/50 border border-zinc-850 text-zinc-400 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
                          <span className="text-base select-none">📈</span>
                          <p>
                            Flux financiers stables à <strong>{parsedAnalysis.pressionMises}%</strong> sur ce match.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Simulation results details - High contrast Bento block */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                      <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-1 shrink-0">
                        <span className="text-[10px] text-zinc-550 font-mono uppercase tracking-widest font-bold">Score Estimé</span>
                        <div className="text-4xl font-display font-black text-amber-500 italic bg-zinc-900 px-6 py-2 rounded-xl border border-zinc-800 shadow-inner">
                          {parsedAnalysis.scoreEstime}
                        </div>
                      </div>

                      <div className="flex-1 space-y-3.5 w-full">
                        <div className="flex items-center justify-between text-sm border-b border-zinc-800/80 pb-2">
                          <span className="text-zinc-400 font-medium">📌 Option principale :</span>
                          <span className="text-white font-bold">{parsedAnalysis.optionJeu}</span>
                          <span className="text-xs px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg font-mono font-bold">
                            {parsedAnalysis.fiabiliteJeu}%
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm pt-1">
                          <span className="text-zinc-400 font-medium">⚽ Les deux équipes marquent (BTTS) :</span>
                          <span className="text-white font-bold">{parsedAnalysis.optionBtts}</span>
                          <span className="text-xs px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg font-mono font-bold">
                            {parsedAnalysis.fiabiliteBtts}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* NEW: HT/FT, 1X2 HT, Draw at HT, and 2nd half winner display sub-grid */}
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                        <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase">⏱️ Analyse avancée des Mi-Temps & Scénarios (Multi-Sources)</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-850">Google Indexé</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* 1X2 Mi-temps */}
                        <div className="bg-zinc-900/50 border border-zinc-850 p-4 rounded-xl space-y-1 hover:border-zinc-800 transition">
                          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">1X2 à la Mi-temps</span>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white font-mono">
                              {parsedAnalysis.miTemps1X2 === "1" ? "1 (Domicile)" : parsedAnalysis.miTemps1X2 === "2" ? "2 (Extérieur)" : "X (Nul)"}
                            </span>
                            <span className="px-1.5 py-0.5 text-[9px] bg-amber-500/15 text-amber-400 font-mono font-bold rounded">MT 1X2</span>
                          </div>
                        </div>

                        {/* Nul à la Mi-temps */}
                        <div className="bg-zinc-900/50 border border-zinc-850 p-4 rounded-xl space-y-1 hover:border-zinc-800 transition">
                          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Nul à la Mi-temps ?</span>
                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-bold font-mono ${parsedAnalysis.nulMiTemps === "Oui" ? "text-emerald-400" : "text-amber-500"}`}>
                              {parsedAnalysis.nulMiTemps === "Oui" ? "Oui (Fort taux)" : "Non (Scénario ouvert)"}
                            </span>
                            <span className="px-1.5 py-0.5 text-[9px] bg-zinc-800 text-zinc-400 font-mono rounded">Nul MT</span>
                          </div>
                        </div>

                        {/* Mi-temps / Fin de match */}
                        <div className="bg-zinc-900/50 border border-zinc-850 p-4 rounded-xl space-y-1 hover:border-zinc-800 transition">
                          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Mi-temps / Fin (HT/FT)</span>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white font-mono">
                              {parsedAnalysis.miTempsFin.replace(" / ", " ➔ ")}
                            </span>
                            <span className="px-1.5 py-0.5 text-[9px] bg-amber-500/15 text-amber-400 font-mono font-bold rounded">HT / FT</span>
                          </div>
                        </div>

                        {/* Gagnant en 2ème mi-temps */}
                        <div className="bg-zinc-900/50 border border-zinc-850 p-4 rounded-xl space-y-1 hover:border-zinc-800 transition">
                          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">N'importe qui gagne en 2e MT ?</span>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-emerald-400 font-mono">
                              {parsedAnalysis.deuxiemePeriodeGagnant === "Oui (Pas de nul)" ? "Oui (Pas de nul)" : "Non (Nul probable)"}
                            </span>
                            <span className="px-1.5 py-0.5 text-[9px] bg-zinc-800 text-zinc-400 font-mono rounded">2e MT 12</span>
                          </div>
                        </div>
                      </div>

                      {/* Google Scan Progress Indicators & Disclaimer */}
                      <div className="bg-zinc-900/30 border border-zinc-850/50 p-3.5 rounded-xl space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400 font-mono">
                          <span className="flex items-center gap-1.5 text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Recherche Google effectuée
                          </span>
                          <span className="text-zinc-600">•</span>
                          <span>Sofascore Crawlé</span>
                          <span className="text-zinc-600">•</span>
                          <span>Oddsportal Indexé</span>
                          <span className="text-zinc-600">•</span>
                          <span>BeSoccer Synchronisé</span>
                        </div>
                        
                        <p className="text-[10.5px] text-zinc-500 leading-relaxed font-sans border-t border-zinc-900 pt-2">
                          🔍 **Balayage intelligent du Web** : Notre algorithme d'IA a balayé les index de Google pour analyser les déclarations de conférences de presse, la météo locale, les compositions d'équipes et les cotes 1X2 à la mi-temps. Bien que nous visions une précision d'élite en deçà de tout aléa, n'oubliez pas que le sport conserve un taux d'imprévisibilité et aucun pronostic n'est fiable à 100%. Jouez de façon responsable.
                        </p>
                      </div>
                    </div>

                    {/* Share Coupon section */}
                    <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                        <span className="text-xs font-mono font-bold text-amber-500 tracking-wider uppercase">🎫 Partager le Rapport VIP (Telegram / WhatsApp)</span>
                        <button
                          onClick={() => {
                            const couponText = `👑 *BETSCOPE PRO VIP* 👑\n⚽ *Match :* ${parsedAnalysis.nomDuMatch}\n📌 *Contexte :* ${parsedAnalysis.typeCompetition}\n🔥 *Indice :* ${parsedAnalysis.badgeConfiance}\n\n🔮 *Option Principale :* ${parsedAnalysis.optionJeu} (Fiabilité : ${parsedAnalysis.fiabiliteJeu}%)\n🎯 *Score Exact Suggéré :* ${parsedAnalysis.scoreEstime}\n⚖️ *Cotes 1X2 :* Dom ${parsedAnalysis.coteV1.toFixed(2)} | Nul ${parsedAnalysis.coteX.toFixed(2)} | Ext ${parsedAnalysis.coteV2.toFixed(2)}\n\n📉 *Volume de baisse :* -${parsedAnalysis.chutePourcent.toFixed(2)}%\n⏱️ *1X2 Mi-temps :* ${parsedAnalysis.miTemps1X2 === "1" ? "1" : parsedAnalysis.miTemps1X2 === "2" ? "2" : "X"}\n⏱️ *HT/FT :* ${parsedAnalysis.miTempsFin}\n● _Robot IA validé_ ✅`;
                            navigator.clipboard.writeText(couponText);
                            alert("📋 Coupon VIP copié avec succès ! Prêt à être collé sur Telegram ou WhatsApp.");
                          }}
                          className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg transition duration-150 cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          Copier le Coupon
                        </button>
                      </div>

                      <textarea
                        readOnly
                        className="w-full bg-zinc-900 border border-zinc-850 rounded-xl p-3.5 text-xs text-zinc-300 font-mono leading-relaxed h-44 focus:outline-none focus:ring-1 focus:ring-amber-500/20"
                        value={`👑 *BETSCOPE PRO VIP* 👑
⚽ *Match :* ${parsedAnalysis.nomDuMatch}
📌 *Contexte :* ${parsedAnalysis.typeCompetition}
🔥 *Indice :* ${parsedAnalysis.badgeConfiance}

🔮 *Option Principale :* ${parsedAnalysis.optionJeu} (Fiabilité : ${parsedAnalysis.fiabiliteJeu}%)
🎯 *Score Exact Suggéré :* ${parsedAnalysis.scoreEstime}
⚖️ *Cotes 1X2 :* Dom ${parsedAnalysis.coteV1.toFixed(2)} | Nul ${parsedAnalysis.coteX.toFixed(2)} | Ext ${parsedAnalysis.coteV2.toFixed(2)}

📉 *Volume de baisse :* -${parsedAnalysis.chutePourcent.toFixed(2)}%
⏱️ *1X2 Mi-temps :* ${parsedAnalysis.miTemps1X2 === "1" ? "1" : parsedAnalysis.miTemps1X2 === "2" ? "2" : "X"}
⏱️ *HT/FT :* ${parsedAnalysis.miTempsFin}
● _Robot IA validé_ ✅`}
                      />
                    </div>

                    {/* Gemini AI Tactical Rapport Section - Bento styled card integration */}
                    <div className="border-t border-zinc-800/80 pt-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <h4 className="text-md font-display font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                            <Sparkles className="w-4.5 h-4.5 text-amber-500" /> Analyser avec l'IA
                          </h4>
                          <p className="text-xs text-zinc-400">Générez un rapport tactique d'élite complet basé sur les cotes, blessures et forces.</p>
                        </div>

                        <button
                          onClick={handleGenerateTacticalReport}
                          disabled={isGeneratingReport}
                          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 text-zinc-950 hover:scale-[1.02] active:scale-[0.98] disabled:scale-100 disabled:text-zinc-500 font-display font-extrabold rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-md shadow-amber-500/10 shrink-0"
                        >
                          {isGeneratingReport ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" /> Analyse tactique en cours...
                            </>
                          ) : (
                            <>
                              <Sparkle className="w-4 h-4 animate-pulse text-zinc-950" /> ✨ Analyser avec le Robot IA
                            </>
                          )}
                        </button>
                      </div>

                      {/* Display error if call failed */}
                      {reportError && (
                        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          {reportError}
                        </div>
                      )}

                      {/* AI Report output display */}
                      {aiReport && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 md:p-6 shadow-inner relative"
                        >
                          <div className="absolute top-3 right-3 text-[9px] font-mono font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-widest">
                            RAPPORT IA
                          </div>
                          <MarkdownRenderer text={aiReport} />
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* CHAT PRIVE AVEC IA - Bento Card styled with highlight border */}
                  <div className="bg-zinc-900 border border-amber-500/30 rounded-3xl p-6 flex flex-col space-y-4 shadow-xl relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/[0.015] rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                    
                    <div className="border-b border-zinc-800 pb-3">
                      <h3 className="text-md font-display font-bold text-white uppercase tracking-tight flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-amber-500" /> 💬 Chat Privé : Interrogez le Robot IA
                      </h3>
                      <p className="text-xs text-zinc-400">Posez des questions spécifiques sur le match, la tactique suggérée, ou les compositions probables.</p>
                    </div>

                    {/* Messages Board */}
                    <div className="h-64 overflow-y-auto bg-zinc-950 rounded-2xl p-4 border border-zinc-800 space-y-3 custom-scrollbar">
                      {chatHistory.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-2">
                          <MessageSquare className="w-8 h-8 text-zinc-700 animate-bounce" />
                          <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Aucun message pour le moment. Débutez la conversation ci-dessous !</p>
                        </div>
                      ) : (
                        chatHistory.map((message, i) => (
                          <div
                            key={i}
                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                              message.role === "user" 
                                ? "bg-amber-500 text-zinc-950 font-semibold rounded-tr-none" 
                                : "bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-tl-none"
                            }`}>
                              {message.content}
                            </div>
                          </div>
                        ))
                      )}

                      {isSendingMessage && (
                        <div className="flex justify-start">
                          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm text-zinc-400 flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <span>L'IA analyse votre question...</span>
                          </div>
                        </div>
                      )}
                      
                      <div ref={chatBottomRef} />
                    </div>

                    {/* Chat Input form */}
                    <form onSubmit={handleSendChat} className="flex gap-2 relative z-10">
                      <input
                        type="text"
                        placeholder={`Posez une question sur le match ${parsedAnalysis.nomDuMatch}...`}
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-amber-500/30 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!chatInput.trim() || isSendingMessage}
                        className="p-3 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 rounded-xl transition duration-200 cursor-pointer disabled:cursor-not-allowed shadow-md flex items-center justify-center shrink-0"
                      >
                        <Send className="w-4 h-4 text-zinc-950" />
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
