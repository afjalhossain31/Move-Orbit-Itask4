import { useState, useRef, useEffect } from "react";
import { X, Send, Bot } from "lucide-react";
import { getGameResult, getMatchups } from "../utils/gameLogic";

function answerQuestion(question, moves) {
  const q = question.toLowerCase().trim();
  const n = moves.length;
  const half = (n - 1) / 2;

  // প্রশ্নের ভেতর কোন কোন মুভের নাম আছে তা খুঁজে বের করা (আগে যেটা লেখা হয়েছে সেই ক্রমে)
  const mentioned = [];
  moves.forEach((m) => {
    const pos = q.indexOf(m.toLowerCase());
    if (pos !== -1) mentioned.push({ name: m, pos });
  });
  mentioned.sort((a, b) => a.pos - b.pos);
  const foundMoves = mentioned.map((item) => item.name);

  // ১. সাধারণ শুভেচ্ছা
  if (/^(hi|hello|hey|salam|assalamu|yo)\b/.test(q)) {
    return `Hello! I'm your Move Orbit bot. We're playing with ${n} moves: ${moves.join(", ")}. Ask me things like "What move wins against ${moves[0]}?", "Does ${moves[1]} beat ${moves[0]}?", or "What is the best possible strategy?".`;
  }

  // ২. দুটি মুভের তুলনা ("Does Paper beat Rock?", "Rock vs Scissors", "Can Osiris defeat Fire?")
  if (foundMoves.length >= 2) {
    const [m1, m2] = foundMoves;
    const i1 = moves.indexOf(m1);
    const i2 = moves.indexOf(m2);
    const res = getGameResult(moves, i1, i2);

    if (res === "Win") {
      return `Yes! ${m1} beats ${m2} in the current move order.`;
    }
    if (res === "Lose") {
      return `No, ${m1} loses to ${m2}. So ${m2} wins this matchup.`;
    }
    return `It's a Draw! ${m1} and ${m2} are the same move.`;
  }

  // ৩. একটি মুভ নিয়ে প্রশ্ন ("What move wins against Osiris?", "What beats Rock?", "What loses to Paper?")
  if (foundMoves.length === 1) {
    const m = foundMoves[0];
    const idx = moves.indexOf(m);
    const { winsAgainst, losesTo } = getMatchups(moves, idx);

    if (
      q.includes("wins against") ||
      q.includes("win against") ||
      q.includes("beats " + m.toLowerCase()) ||
      q.includes("beat " + m.toLowerCase()) ||
      q.includes("defeat") ||
      q.includes("counter") ||
      q.includes("lose to") ||
      q.includes("loses to")
    ) {
      return `To beat ${m}, you should play: ${losesTo.join(", ")}.`;
    }

    if (q.includes("who does") || q.includes("can " + m.toLowerCase()) || q.includes("strong")) {
      return `${m} beats: ${winsAgainst.join(", ")}. And it loses to: ${losesTo.join(", ")}.`;
    }

    return `${m} beats: ${winsAgainst.join(", ")}. It loses to: ${losesTo.join(", ")}.`;
  }

  // ৪. স্ট্র্যাটেজি ("What is best/bets possible strategy?", "How to win?")
  if (
    q.includes("strategy") ||
    q.includes("best") ||
    q.includes("bets") ||
    q.includes("tip") ||
    q.includes("how to win") ||
    q.includes("trick") ||
    q.includes("chance") ||
    q.includes("probability")
  ) {
    return `In a fair nontransitive game with ${n} moves, every move beats ${half} move(s) and loses to ${half} move(s). Against a random computer using HMAC, every move has an equal 1/${n} win chance—so the best possible strategy is to pick uniformly at random!`;
  }

  // ৫. HMAC / Fair Play / Verification
  if (
    q.includes("hmac") ||
    q.includes("fair") ||
    q.includes("cheat") ||
    q.includes("verify") ||
    q.includes("key") ||
    q.includes("hash") ||
    q.includes("trust")
  ) {
    return `Before you choose a move, the computer picks its move randomly and shows its HMAC-SHA256 hash using a secret key. After the round ends, both the move and key are revealed so you can verify HMAC-SHA256(key, move) matches the original hash.`;
  }

  // ৬. রুলস, মুভ লিস্ট, সেটিংস বা ড্র্যাগ-অ্যান্ড-ড্রপ
  if (
    q.includes("rule") ||
    q.includes("how to play") ||
    q.includes("move") ||
    q.includes("list") ||
    q.includes("order") ||
    q.includes("change") ||
    q.includes("add") ||
    q.includes("drag") ||
    q.includes("setting")
  ) {
    return `Current moves (${n}): ${moves.join(" → ")}. Each move beats ${half} move(s) and loses to ${half} move(s). You can add, rename, or reorder moves by drag-and-drop in Settings to change the rules.`;
  }

  // ৭. ধন্যবাদ / বিদায়
  if (q.includes("thank") || q.includes("bye") || q.includes("good")) {
    return `You're welcome! Good luck in Move Orbit!`;
  }

  // ৮. অজানা প্রশ্ন হলে সহায়ক উত্তর
  return `I didn't quite catch that. With the current moves (${moves.join(", ")}), try asking:\n• "What move wins against ${moves[0]}?"\n• "Does ${moves[1]} beat ${moves[0]}?"\n• "What is the best possible strategy?"\n• "How does HMAC work?"`;
}

export default function HelpBotModal({ moves, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: `Hi! Ask me anything about the current moves (${moves.join(", ")}), rules, strategy, or fair play.`,
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const reply = answerQuestion(input, moves);
    setMessages([
      ...messages,
      { role: "user", text: input },
      { role: "bot", text: reply },
    ]);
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
              className={`p-3 rounded-xl text-sm max-w-[85%] whitespace-pre-line ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white ml-auto"
                  : "bg-slate-800 text-slate-200 mr-auto"
              }`}
            >
              {msg.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-700 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask: What move wins against ${moves[0]}?`}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg text-white"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}