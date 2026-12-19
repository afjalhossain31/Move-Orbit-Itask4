import { useState } from "react";
import { X, Send, Bot } from "lucide-react";
import { getGameResult, getMatchups } from "../utils/gameLogic";

function answerQuestion(question, moves) {
  const q = question.toLowerCase();
  const mentioned = moves.filter((m) => q.includes(m.toLowerCase()));

  if (q.includes("strategy") || q.includes("best")) {
    return `In a fair nontransitive game with ${moves.length} moves, every move beats ${(moves.length - 1) / 2} moves and loses to ${(moves.length - 1) / 2} moves. Against a truly random computer using HMAC, every move has an equal 1/${moves.length} win chance—there is no dominant strategy!`;
  }

  if (mentioned.length >= 2 && (q.includes("beat") || q.includes("win") || q.includes("against"))) {
    const [m1, m2] = mentioned;
    const i1 = moves.indexOf(m1);
    const i2 = moves.indexOf(m2);
    const res = getGameResult(moves, i1, i2);
    if (res === "Win") return `Yes! ${m1} beats ${m2}.`;
    if (res === "Lose") return `No, ${m1} loses to ${m2}.`;
    return `It's a Draw!`;
  }

  if (mentioned.length === 1) {
    const m = mentioned[0];
    const idx = moves.indexOf(m);
    const { winsAgainst, losesTo } = getMatchups(moves, idx);
    if (q.includes("win against") || q.includes("beats " + m.toLowerCase()) || q.includes("lose to")) {
      return `To beat ${m}, you should play: ${losesTo.join(", ")}.`;
    }
    return `${m} beats: ${winsAgainst.join(", ")}. It loses to: ${losesTo.join(", ")}.`;
  }

  return `I currently know these moves: ${moves.join(", ")}. Try asking "What beats ${moves[0]}?", "Does ${moves[1]} beat ${moves[0]}?", or "What is the best strategy?"`;
}

export default function HelpBotModal({ moves, onClose }) {
  const [messages, setMessages] = useState([
    { role: "bot", text: `Hi! Ask me anything about the current moves (${moves.join(", ")}) or game strategy.` }
  ]);
  const [input, setInput] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const reply = answerQuestion(input, moves);
    setMessages([...messages, { role: "user", text: input }, { role: "bot", text: reply }]);
    setInput("");
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md flex flex-col h-[480px] shadow-2xl">
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <div className="flex items-center gap-2 font-bold text-white">
            <Bot className="w-5 h-5 text-indigo-400" /> AI Help Bot
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl text-sm max-w-[85%] ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white ml-auto"
                  : "bg-slate-800 text-slate-200 mr-auto"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-700 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask: What beats ${moves[0]}?`}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
          />
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg text-white">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}