import { useState, useEffect, useCallback } from "react";
import { Settings, Bot, ShieldCheck, RefreshCw } from "lucide-react";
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

  const startNewRound = useCallback(async (currentMoves = moves) => {
    const randomIdx = Math.floor(Math.random() * currentMoves.length);
    const key = generateSecretKey();
    const digest = await calculateHMAC(key, currentMoves[randomIdx]);

    setCompIndex(randomIdx);
    setSecretKey(key);
    setHmac(digest);
    setUserIndex(null);
    setResult(null);
  }, [moves]);

  useEffect(() => {
    startNewRound(moves);
  }, [moves, startNewRound]);

  const handlePlayerMove = (idx) => {
    if (result !== null) return;
    setUserIndex(idx);
    const gameRes = getGameResult(moves, idx, compIndex);
    setResult(gameRes);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
              RPS Arena
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {moves.length} moves • Fair Play (HMAC-SHA256)
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowBot(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm text-indigo-300 font-medium transition"
            >
              <Bot className="w-4 h-4" /> Help Bot
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm text-slate-200 font-medium transition"
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
          </div>
        </div>

        {/* HMAC Display (Shown BEFORE player chooses) */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 mb-6">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1">
            <ShieldCheck className="w-4 h-4" /> Computer's Committed HMAC-SHA256:
          </div>
          <p className="font-mono text-[11px] break-all text-slate-300">{hmac || "Generating..."}</p>
        </div>

        {/* Move Buttons */}
        <div className="mb-6">
          <p className="text-sm text-slate-300 mb-3 font-medium">
            {result ? "Round Complete:" : "Choose your move:"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {moves.map((move, idx) => (
              <button
                key={idx}
                disabled={result !== null}
                onClick={() => handlePlayerMove(idx)}
                className={`py-4 px-3 rounded-2xl font-bold text-sm md:text-base border transition transform active:scale-95 ${
                  userIndex === idx
                    ? "bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/30"
                    : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-indigo-500 disabled:opacity-50"
                }`}
              >
                {move}
              </button>
            ))}
          </div>
        </div>

        {/* Result & Fair Play Verification */}
        {result && (
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="text-sm">
                <p className="text-slate-400">Your move: <span className="text-white font-semibold">{moves[userIndex]}</span></p>
                <p className="text-slate-400">Computer's move: <span className="text-emerald-300 font-semibold">{moves[compIndex]}</span></p>
              </div>
              <div
                className={`text-2xl font-black px-4 py-1.5 rounded-xl ${
                  result === "Win"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : result === "Lose"
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                You {result}!
              </div>
            </div>

            <div className="bg-slate-950/70 rounded-xl p-3 border border-slate-800">
              <p className="text-xs font-semibold text-indigo-400 mb-1">
                HMAC Secret Key (Verify Fair Play):
              </p>
              <p className="font-mono text-[11px] break-all text-slate-300 mb-2">{secretKey}</p>
              <p className="text-[11px] text-slate-400">
                Verify by computing <code className="text-slate-200">HMAC-SHA256(key, "{moves[compIndex]}")</code> — it matches the HMAC shown above.
              </p>
            </div>

            <button
              onClick={() => startNewRound(moves)}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold transition"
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