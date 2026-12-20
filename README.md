# Move Orbit

A generalized, single-player **Rock-Paper-Scissors** web application built with **React (Vite)** and **Tailwind CSS**, featuring provably fair play using **HMAC-SHA256**, customizable odd-numbered move sets with drag-and-drop ordering, and an integrated **Help Bot**.

## Features
- **No Registration Required:** Opens directly into the game with the default 3 moves (`Rock`, `Paper`, `Scissors`).
- **Generalized Nontransitive Rules:** Supports any arbitrary odd number of moves (`N >= 3`). Each move beats the previous `(N - 1) / 2` moves and loses to the next `(N - 1) / 2` moves.
- **Customizable Settings:**
  - Add or remove moves in pairs to maintain an odd count (`>= 3`).
  - Newly added moves automatically receive randomly generated nice names (e.g., `Osiris`, `Fire`, `Borg`, `Fang`, `Draco`).
  - Rename any move directly in the settings dialog.
  - Reorder moves using **drag-and-drop** to change what beats what.
- **Provably Fair Play (HMAC-SHA256):**
  - Before the player selects a move, the computer generates a 256-bit secret key using the Web Crypto API, commits to a random move, and displays the `HMAC-SHA256` digest.
  - After the round ends, the computer reveals its move and the secret key so the player can verify that `HMAC-SHA256(key, computerMove)` matches the initial digest.
- **Copy Buttons:** One-click copy for both the HMAC digest and the secret key.
- **Help Bot (Part 2):** Built-in natural language assistant that dynamically answers questions based on the current move list and order (e.g., *"What beats Osiris?"*, *"Does Paper beat Rock?"*, *"What is the best strategy?"*).
- **Responsive Gaming UI:** Clean dark-theme arena layout with subtle grid styling that adapts to mobile, tablet, and desktop screens.
- **Stateless:** No statistics, history, or backend state are stored.

## Tech Stack
- **React** + **Vite**
- **Tailwind CSS**
- **Lucide React** (icons)
- **Web Crypto API** (secure random keys & HMAC-SHA256)

## Project Structure
```text
src/
├── main.jsx
├── index.css
├── App.jsx
├── utils/
│   ├── gameLogic.js      # Nontransitive win/lose/draw logic & matchups
│   ├── hmac.js           # 256-bit key generation & HMAC-SHA256
│   └── niceNames.js      # Random nice name generator
└── components/
    ├── SettingsModal.jsx # Odd move count, rename, drag-and-drop ordering
    └── HelpBotModal.jsx  # Natural language help bot