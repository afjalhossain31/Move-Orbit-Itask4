// userIndex এবং compIndex দিয়ে রেজাল্ট বের করে
// নিয়ম: প্রতিটি মুভ তার পরের half সংখ্যক মুভের কাছে হারে এবং আগের half সংখ্যক মুভকে হারায়।
// উদাহরণ: ['Rock', 'Paper', 'Scissors']
// Rock(0) -> পরের ১টি Paper(1)-এর কাছে হারে, আগের ১টি Scissors(2)-কে হারায়।
export function getGameResult(moves, userIndex, compIndex) {
  if (userIndex === compIndex) return "Draw";
  const n = moves.length;
  const half = Math.floor(n / 2);
  const diff = (compIndex - userIndex + n) % n;
  return diff > half ? "Win" : "Lose";
}

// কোন মুভ কাকে হারায় তা বের করার ফাংশন (Help Bot-এর জন্য কাজে লাগবে)
export function getMatchups(moves, targetIndex) {
  const winsAgainst = [];
  const losesTo = [];
  moves.forEach((move, idx) => {
    if (idx === targetIndex) return;
    const res = getGameResult(moves, targetIndex, idx);
    if (res === "Win") winsAgainst.push(move);
    else losesTo.push(move);
  });
  return { winsAgainst, losesTo };
}