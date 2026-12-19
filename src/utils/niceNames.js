const NICE_NAMES = [
    "Osiris", "Fire", "Borg", "Nova", "Titan", "Frost", "Shadow", "Blade",
    "Aegis", "Storm", "Vortex", "Pulse", "Phantom", "Echo", "Mirage", "Apex",
    "Specter", "Hydra", "Zenith", "Orbit", "Rune", "Fang", "Solar", "Lunar",
    "Draco", "Valkyrie", "Chronos", "Nexus", "Wraith", "Krypton"
];

export function getRandomNiceName(existingMoves) {
    const available = NICE_NAMES.filter(
        (name) => !existingMoves.includes(name)
    );
    if (available.length > 0) {
        return available[Math.floor(Math.random() * available.length)];
    }
    return `Rune-${Math.floor(100 + Math.random() * 900)}`;
}