# Memory Card Matching Game

A full-stack, premium "Concentration" card matching game built with React + Vite, a FastAPI Python backend, and natively containerized via Docker.

## Game Logic

1. **Objective:** Find all matching pairs of cards on a face-down grid as quickly as possible.
2. **Preview Phase:** At the strict start of each round, all cards are briefly revealed face-up for exactly 3 seconds, granting you a tiny window to memorize their positions.
3. **Playing:** 
   - Tap any card to flip it over.
   - Tap a second card attempting to find its match.
   - **Matched Pair:** Both cards remain face-up and are locked with a glowing green pulse.
   - **Mismatched Pair:** Both cards display a red error border, visually shake, and flip back face-down after a 1-second delay so you can internalize what you saw.
4. **Time Limit:** You have a strict **3-minute (180 seconds)** time limit to find all matching pairs. 
5. **Difficulties:** You can scale the game difficulty which modifies the grid dimensions directly:
   - **Easy:** 4x4 (8 pairs)
   - **Medium:** 4x5 (10 pairs)
   - **Hard:** 5x6 (15 pairs)
   - **Expert:** 6x6 (18 pairs)

## Scoring Logic

Your final score honors both your completion success and reaction speed:
- **Base Score:** 50 baseline points are awarded for successfully matching all pairs.
- **Speed Bonus:** You earn **2 bonus points** for every remaining second left on the 3-minute clock.
  - *Formula: `50 + (180 - total_elapsed_seconds) * 2`*
  - *Example calculation: Finishing the game in 60 seconds (leaving 120s on the clock) gives you 50 + (120 * 2) = **290 points**.*
- **Failure:** If the 3-minute timer reaches zero before all pairs are found, you automatically lose the round and score **0 points**.

## Architecture & Tech Stack

This project is built using a secure, unified frontend-backend structure.
- **Frontend (React + Vite):** Uses modern React states hooked strictly to the API. Employs advanced vanilla CSS "Glassmorphism" for a blurry layered visual experience, and manual 3D `rotateY()` DOM transforms.
- **Backend (Python + FastAPI):** Hosts all the robust logic on the server to effectively stop front-end cheating. The API creates and holds session dicts, shuffles the custom deck locally, validates matched tuples natively, strictly checks time limits locally, and exposes the SVG image dataset natively through an `/images` route.
- **Docker Integration:** Features a two-stage `Dockerfile`. The first stage builds the node static assets, the second stage mounts them into the Python API container, serving both cleanly behind port `3000` via `uvicorn`. 
- **Card Images:** Uses a high-quality selection of scalable, native `SVG` playing card files contained in a designated `Cards` dataset directory.

## How to Run locally

As long as you have Docker configured locally, simply navigate to this directory via Terminal and boot the stack configuration natively.

1. Build and run the app:
    ```bash
    docker compose up -d --build
    ```
2. Open your browser to the backend host:
   [http://localhost:3000](http://localhost:3000)
3. Stopping the server:
    ```bash
    docker compose down
    ```
