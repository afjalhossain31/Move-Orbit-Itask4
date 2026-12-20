import { useState, useEffect, useCallback } from "react";
import {
  Settings,
  Bot,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Swords,
  Trophy,
  Skull,
  Handshake,
} from "lucide-react";
import { generateSecretKey, calculateHMAC } from "./utils/hmac";
import { getGameResult } from "./utils/gameLogic";
import SettingsModal from "./components/SettingsModal";
import HelpBotModal from "./components/HelpBotModal";

const DEFAULT_MOVES = ["Rock", "Paper", "Scissors"];

export default function App() {
  const [moves, setMoves] = useState(DEFAULT_MOVES);
  const [compIndex, setCompIndex] = useState(null);
  const [secretKey, setSecretKey] = useState("");
  const [hmac, setHmac] = useState("");
  const [userIndex, setUserIndex] = useState(null);
  const [result, setResult] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showBot, setShowBot] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const startNewRound = useCallback(async (currentMoves = moves) => {
    const randomIdx = Math.floor(Math.random() * currentMoves.length);
    const key = generateSecretKey();
    const digest = await calculateHMAC(key, currentMoves[randomIdx]);

    setCompIndex(randomIdx);
    setSecretKey(key);
    setHmac(digest);
    setUserIndex(null);
    setResult(null);
    setCopiedField(null);
  }, [moves]);

  useEffect(() => {
    startNewRound(moves);
  }, [moves, startNewRound]);

  const handlePlayerMove = (idx) => {
    if (result !== null) return;
    setUserIndex(idx);
    setResult(getGameResult(moves, idx, compIndex));
  };

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start sm:justify-center px-3 py-5 sm:p-6 bg-game-arena overflow-hidden">
      {/* Subtle decorative orbit ring */}
      <div className="pointer-events-none absolute w-[520px] h-[520px] sm:w-[700px] sm:h-[700px] rounded-full border border-indigo-500/10" />

      <div className="relative w-full max-w-2xl bg-slate-900/85 backdrop-blur-xl border border-slate-700/80 rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-8 shadow-[0_20px_70px_-15px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Top gradient accent bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pb-5 border-b border-slate-800/90">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-500 to-emerald-400 shadow-lg shadow-indigo-500/30 ring-1 ring-white/20 shrink-0">
              <Swords className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-emerald-300">
                Move Orbit
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[11px] font-semibold text-indigo-300">
                  {moves.length} moves
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      result ? "bg-amber-400" : "bg-emerald-400 animate-pulse"
                    }`}
                  />
                  {result ? "Round Complete" : "Fair Play • HMAC-SHA256"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowBot(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-400/50 rounded-xl text-xs sm:text-sm text-indigo-200 font-semibold transition cursor-pointer"
            >
              <Bot className="w-4 h-4" /> Help Bot
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 hover:border-slate-500 rounded-xl text-xs sm:text-sm text-slate-200 font-semibold transition cursor-pointer"
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
          </div>
        </div>

        {/* HMAC Display */}
        <div className="bg-slate-950/85 border border-emerald-500/30 rounded-2xl p-3.5 sm:p-4 mb-6 shadow-inner">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Computer&apos;s Committed HMAC-SHA256</span>
            </div>
            <button
              onClick={() => handleCopy(hmac, "hmac")}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-[11px] text-slate-300 hover:text-emerald-300 transition cursor-pointer shrink-0"
            >
              {copiedField === "hmac" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === "hmac" ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="font-mono text-[10px] sm:text-[11px] break-all text-slate-200 bg-slate-900/90 px-3 py-2.5 rounded-xl border border-slate-800/90 tracking-wide">
            {hmac || "Generating..."}
          </p>
        </div>

        {/* Move Selection */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] sm:text-xs uppercase tracking-widest text-slate-400 font-bold">
              {result ? "Moves" : "Choose Your Move"}
            </p>
            {!result && (
              <p className="text-[11px] text-slate-500">
                Select one to reveal outcome
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
            {moves.map((move, idx) => {
              const isUserPick = userIndex === idx;
              const isCompPick = result !== null && compIndex === idx;
              const isLastOdd = moves.length % 2 === 1 && idx === moves.length - 1;
              return (
                <button
                  key={idx}
                  disabled={result !== null}
                  onClick={() => handlePlayerMove(idx)}
                  className={`relative flex items-center justify-center py-4 px-3 rounded-2xl font-bold text-xs sm:text-sm md:text-base border transition-all duration-200 cursor-pointer disabled:cursor-default ${
                    isLastOdd ? "col-span-2 sm:col-span-1" : ""
                  } ${
                    isUserPick
                      ? "bg-gradient-to-br from-indigo-600 to-indigo-700 border-indigo-300 text-white shadow-lg shadow-indigo-500/40 -translate-y-0.5"
                      : isCompPick
                      ? "bg-emerald-500/15 border-emerald-400/80 text-emerald-200 shadow-lg shadow-emerald-500/20"
                      : "bg-slate-800/75 border-slate-700/80 text-slate-100 hover:bg-slate-800 hover:border-indigo-400/80 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-35"
                  }`}
                >
                  <span className="truncate">{move}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Arena */}
        {result && (
          <div className="bg-slate-800/50 border border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-4">
            {/* VS Cards */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 text-center">
              <div className="bg-slate-950/75 border border-indigo-500/40 rounded-xl p-3 min-w-0">
                <p className="text-[10px] sm:text-[11px] uppercase tracking-widest text-indigo-300 font-semibold mb-1">
                  You
                </p>
                <p className="font-extrabold text-white text-sm sm:text-base truncate">
                  {moves[userIndex]}
                </p>
              </div>

              <span className="text-[10px] sm:text-xs font-black text-slate-300 bg-slate-900 px-2.5 py-1.5 rounded-full border border-slate-700 shadow-sm">
                VS
              </span>

              <div className="bg-slate-950/75 border border-emerald-500/40 rounded-xl p-3 min-w-0">
                <p className="text-[10px] sm:text-[11px] uppercase tracking-widest text-emerald-300 font-semibold mb-1">
                  Computer
                </p>
                <p className="font-extrabold text-white text-sm sm:text-base truncate">
                  {moves[compIndex]}
                </p>
              </div>
            </div>

            {/* Result Banner */}
            <div
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-black text-lg sm:text-xl tracking-wide border ${
                result === "Win"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                  : result === "Lose"
                  ? "bg-rose-500/15 border-rose-500/40 text-rose-400"
                  : "bg-amber-500/15 border-amber-500/40 text-amber-300"
              }`}
            >
              {result === "Win" && <Trophy className="w-5 h-5" />}
              {result === "Lose" && <Skull className="w-5 h-5" />}
              {result === "Draw" && <Handshake className="w-5 h-5" />}
              You {result}!
            </div>

            {/* Secret Key Verification */}
            <div className="bg-slate-950/85 rounded-xl p-3.5 sm:p-4 border border-slate-800">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] sm:text-xs font-bold text-indigo-400">
                  HMAC Secret Key (Verify Fair Play)
                </p>
                <button
                  onClick={() => handleCopy(secretKey, "key")}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-[11px] text-slate-300 hover:text-indigo-300 transition cursor-pointer shrink-0"
                >
                  {copiedField === "key" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedField === "key" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="font-mono text-[10px] sm:text-[11px] break-all text-slate-200 bg-slate-900/90 px-3 py-2.5 rounded-xl border border-slate-800/90 mb-2 tracking-wide">
                {secretKey}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-400 leading-relaxed">
                Compute{" "}
                <code className="text-slate-200 bg-slate-800 px-1.5 py-0.5 rounded">
                  HMAC-SHA256(key, &quot;{moves[compIndex]}&quot;)
                </code>{" "}
                — it matches the HMAC above.
              </p>
            </div>

            <button
              onClick={() => startNewRound(moves)}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 hover:from-indigo-500 hover:via-blue-500 hover:to-emerald-500 text-white py-3 rounded-xl text-sm sm:text-base font-bold shadow-lg shadow-indigo-500/25 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Play Again
            </button>
          </div>
        )}
      </div>

      {showSettings && (
        <SettingsModal
          moves={moves}
          onSave={(newMoves) => setMoves(newMoves)}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showBot && (
        <HelpBotModal moves={moves} onClose={() => setShowBot(false)} />
      )}
    </div>
  );
}