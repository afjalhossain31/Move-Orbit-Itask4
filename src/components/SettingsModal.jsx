import { useState } from "react";
import { X, Plus, Trash2, GripVertical } from "lucide-react";
import { getRandomNiceName } from "../utils/niceNames";

export default function SettingsModal({ moves, onSave, onClose }) {
  const [list, setList] = useState([...moves]);
  const [dragIndex, setDragIndex] = useState(null);

  // বিজোড় সংখ্যা ঠিক রাখতে একবারে ২টি করে মুভ যোগ করা হয়
  const handleAddPair = () => {
    const first = getRandomNiceName(list);
    const second = getRandomNiceName([...list, first]);
    setList([...list, first, second]);
  };

  // বিজোড় সংখ্যা ঠিক রাখতে একবারে ২টি করে মুভ কমানো হয় (সর্বনিম্ন ৩টি)
  const handleRemovePair = () => {
    if (list.length > 3) {
      setList(list.slice(0, -2));
    }
  };

  const handleRename = (index, value) => {
    const updated = [...list];
    updated[index] = value;
    setList(updated);
  };

  // Drag-and-Drop Handlers
  const onDragStart = (index) => setDragIndex(index);
  const onDragOver = (e) => e.preventDefault();
  const onDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex) return;
    const updated = [...list];
    const [movedItem] = updated.splice(dragIndex, 1);
    updated.splice(dropIndex, 0, movedItem);
    setList(updated);
    setDragIndex(null);
  };

  const handleSave = () => {
    const cleaned = list.map((m, i) => m.trim() || `Move${i + 1}`);
    onSave(cleaned);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Game Settings ({list.length} moves)</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-3">
          Drag & drop to reorder. Each move loses to the next {(list.length - 1) / 2} moves and beats the previous {(list.length - 1) / 2}.
        </p>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1 mb-4">
          {list.map((move, idx) => (
            <div
              key={idx}
              draggable
              onDragStart={() => onDragStart(idx)}
              onDragOver={onDragOver}
              onDrop={() => onDrop(idx)}
              className={`flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 cursor-move ${
                dragIndex === idx ? "opacity-50 border-indigo-500" : ""
              }`}
            >
              <GripVertical className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="text-xs font-mono text-slate-400 w-5">{idx + 1}.</span>
              <input
                type="text"
                value={move}
                onChange={(e) => handleRename(idx, e.target.value)}
                className="bg-transparent text-white text-sm flex-1 outline-none"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={handleAddPair}
            className="flex-1 flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Add 2 Moves
          </button>
          <button
            onClick={handleRemovePair}
            disabled={list.length <= 3}
            className="flex-1 flex items-center justify-center gap-1 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white py-2 rounded-lg text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" /> Remove 2
          </button>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-semibold transition"
        >
          Save & Restart Round
        </button>
      </div>
    </div>
  );
}