import os
import uuid
import random
import time
from typing import Dict, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(BASE_DIR)
IMAGES_DIR = os.path.join(PARENT_DIR, "images")
DIST_DIR = os.path.join(PARENT_DIR, "frontend", "dist")
CARDS_DIR = os.path.join(IMAGES_DIR, "Cards")

os.makedirs(IMAGES_DIR, exist_ok=True)
os.makedirs(CARDS_DIR, exist_ok=True)

# Mount images directory
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")

# --- Game Models ---
class StartGameReq(BaseModel):
    difficulty: str  # 'EASY', 'MEDIUM', 'HARD', 'EXPERT'

class FlipReq(BaseModel):
    index: int

class GameState(BaseModel):
    id: str
    difficulty: str
    grid_size: List[int]
    status: str  # 'PLAYING', 'WON', 'LOST'
    time_elapsed: int
    moves: int
    flipped_indices: List[int]
    matched_indices: List[int]

# --- Game Logic Config ---
DIFFICULTIES = {
    "EASY": {"cols": 4, "rows": 4, "pairs": 8},
    "MEDIUM": {"cols": 5, "rows": 4, "pairs": 10},
    "HARD": {"cols": 6, "rows": 5, "pairs": 15},
    "EXPERT": {"cols": 6, "rows": 6, "pairs": 18},
}

TIME_LIMIT = 180  # 3 minutes

# In-memory session storage
games: Dict[str, dict] = {}

def get_available_cards() -> List[str]:
    """Returns list of SVG files from Cards dir."""
    if not os.path.exists(CARDS_DIR):
        return []
    valid_ext = {".svg", ".png"}
    return [f for f in os.listdir(CARDS_DIR) if os.path.splitext(f)[1].lower() in valid_ext]

@app.get("/api/difficulties")
def get_difficulties():
    return DIFFICULTIES

@app.post("/api/game/start")
def start_game(req: StartGameReq):
    diff_key = req.difficulty.upper()
    if diff_key not in DIFFICULTIES:
        raise HTTPException(status_code=400, detail="Invalid difficulty")
    
    config = DIFFICULTIES[diff_key]
    pairs = config["pairs"]
    
    all_cards = get_available_cards()
    if len(all_cards) < pairs:
        # Fallback if not enough cards uploaded
        raise HTTPException(status_code=500, detail=f"Not enough cards in dataset. Need {pairs}, found {len(all_cards)}")
    
    # Select random subsets for pairs
    selected_cards = random.sample(all_cards, pairs)
    
    # Create deck and shuffle
    deck = selected_cards * 2
    random.shuffle(deck)
    
    game_id = str(uuid.uuid4())
    games[game_id] = {
        "id": game_id,
        "difficulty": diff_key,
        "config": config,
        "deck": deck,
        "start_time": time.time(),
        "moves": 0,
        "matched_indices": set(),
        "currently_flipped": [],
        "status": "PLAYING", # PLAYING, WON, LOST
        "score": 0
    }
    
    # We return the game structure, but NOT the full deck (to prevent cheating)
    # We just return the grid size and board indices
    return {
        "id": game_id,
        "difficulty": diff_key,
        "grid": {"cols": config["cols"], "rows": config["rows"], "total": pairs * 2}
    }

@app.post("/api/game/{game_id}/flip")
def flip_card(game_id: str, req: FlipReq):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    
    g = games[game_id]
    
    # Check if game is active
    if g["status"] != "PLAYING":
        return {"status": g["status"]}
        
    # Check time limit
    elapsed = int(time.time() - g["start_time"])
    if elapsed > TIME_LIMIT:
        g["status"] = "LOST"
        return {"status": "LOST", "matched_indices": list(g["matched_indices"])}
        
    idx = req.index
    if idx < 0 or idx >= len(g["deck"]):
        raise HTTPException(status_code=400, detail="Invalid card index")
        
    if idx in g["matched_indices"]:
        raise HTTPException(status_code=400, detail="Card already matched")
        
    if idx in g["currently_flipped"]:
        return {"card": g["deck"][idx], "state": "ALREADY_FLIPPED"}
        
    if len(g["currently_flipped"]) >= 2:
        raise HTTPException(status_code=400, detail="Two cards already flipped, waiting for resolution")
        
    g["currently_flipped"].append(idx)
    card_value = g["deck"][idx]
    
    result = {
        "card": card_value,
        "match": None,
        "matched_indices": list(g["matched_indices"])
    }
    
    if len(g["currently_flipped"]) == 2:
        g["moves"] += 1
        idx1, idx2 = g["currently_flipped"]
        if g["deck"][idx1] == g["deck"][idx2]:
            # Match
            g["matched_indices"].add(idx1)
            g["matched_indices"].add(idx2)
            result["match"] = True
            result["matched_indices"] = list(g["matched_indices"])
            
            # Check win condition
            if len(g["matched_indices"]) == len(g["deck"]):
                g["status"] = "WON"
                time_bonus = max(0, TIME_LIMIT - elapsed) * 2
                g["score"] = 50 + time_bonus
                result["status"] = "WON"
                result["score"] = g["score"]
        else:
            # Mismatch
            result["match"] = False
            
        g["currently_flipped"] = [] # Clear immediately, frontend deals with delay
        
    return result

@app.get("/api/game/{game_id}/state")
def get_state(game_id: str):
    if game_id not in games:
         raise HTTPException(status_code=404, detail="Game not found")
    g = games[game_id]
    elapsed = int(time.time() - g["start_time"])
    
    if g["status"] == "PLAYING" and elapsed > TIME_LIMIT:
        g["status"] = "LOST"
        
    return {
        "id": g["id"],
        "status": g["status"],
        "time_elapsed": elapsed,
        "moves": g["moves"],
        "matched_indices": list(g["matched_indices"]),
        "time_left": max(0, TIME_LIMIT - elapsed),
        "score": g["score"],
        "pairs_total": g["config"]["pairs"]
    }

# Provide initial full deck for the 3-second preview
@app.get("/api/game/{game_id}/preview")
def get_preview(game_id: str):
    if game_id not in games:
         raise HTTPException(status_code=404, detail="Game not found")
    # Only allow getting deck if no moves have been made to avoid cheating mid-game
    g = games[game_id]
    if g["moves"] > 0 or len(g["currently_flipped"]) > 0:
        raise HTTPException(status_code=403, detail="Preview only allowed at start of game")
        
    return {"deck": g["deck"]}

if os.path.exists(DIST_DIR):
    app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="dist")
else:
    @app.get("/")
    def index():
        return {"message": "Frontend not built. Please run 'npm run build' in frontend directory."}
    @app.get("/{full_path:path}")
    def fallback(full_path: str):
        return {"message": "Frontend not built"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=3000, reload=True)
