#!/usr/bin/env python3
"""Builds every game in src/*.js into games/<id>/index.html and writes games.json for the hub.

Each src file starts with header lines:
  // title: Game Name
  // about: one short line for the hub card
  // tag: Team battle
  // search: 2-4 sentences describing the game
  // art: <svg elements on a 100x100 canvas>
The rest of the file is the game code (it calls Arcade.start).
Run:  python3 tools/build.py
"""
import json, re, pathlib, html
ROOT = pathlib.Path(__file__).resolve().parent.parent
FIXED = [
  {"id":"galaxy","name":"Galaxy Defender","about":"Chat for a ship, tap to shoot the meteors","tag":"Co-op · Space","path":"../",
   "art":'<rect width="100" height="100" fill="#1a0b45"/><circle cx="20" cy="20" r="1" fill="#fff"/><circle cx="70" cy="12" r="1.2" fill="#fff"/><circle cx="85" cy="40" r="1" fill="#fff"/><circle cx="50" cy="78" r="22" fill="#1fb38a"/><ellipse cx="50" cy="78" rx="32" ry="6" fill="none" stroke="#ffd25d" stroke-width="2.5" transform="rotate(-10 50 78)"/><polygon points="30,18 42,22 38,33 27,30" fill="#7a4a3a" stroke="#c97b5a"/><polygon points="68,30 76,33 73,41 65,38" fill="#7a4a3a" stroke="#c97b5a"/><polygon points="22,58 27,68 22,65 17,68" fill="#ff5d8f"/><polygon points="80,56 85,66 80,63 75,66" fill="#5dd5ff"/><line x1="22" y1="56" x2="34" y2="34" stroke="#ff5d8f" stroke-width="1.5"/><line x1="80" y1="54" x2="71" y2="40" stroke="#5dd5ff" stroke-width="1.5"/>'},
  {"id":"bvg","name":"Boys vs Girls","about":"Pick a team, tap to push the bar to your side","tag":"Team battle","path":"../bvg/",
   "art":'<rect width="50" height="100" fill="#7a1450"/><rect x="50" width="50" height="100" fill="#0b3d73"/><path d="M50 0 L46 30 L54 50 L46 70 L50 100" stroke="#fff" stroke-width="2" fill="none"/><text x="50" y="24" font-size="13" text-anchor="middle" fill="#7fd0ff" stroke="#0b0620" stroke-width="3" paint-order="stroke" font-family="Bungee,sans-serif">BOYS</text><text x="50" y="40" font-size="10" text-anchor="middle" fill="#ffd25d" font-family="Bungee,sans-serif">VS</text><text x="50" y="56" font-size="13" text-anchor="middle" fill="#ff7ab8" stroke="#0b0620" stroke-width="3" paint-order="stroke" font-family="Bungee,sans-serif">GIRLS</text><circle cx="30" cy="72" r="9" fill="#ffd2b0"/><circle cx="24" cy="63" r="5" fill="#b3471e"/><circle cx="36" cy="63" r="5" fill="#b3471e"/><rect x="22" y="80" width="16" height="14" rx="5" fill="#ff3d8f"/><circle cx="70" cy="72" r="9" fill="#ffd2b0"/><path d="M61 70 L64 60 L68 66 L71 58 L74 66 L79 61 L78 70 Z" fill="#18a6ff"/><rect x="62" y="80" width="16" height="14" rx="5" fill="#1f6dff"/><rect x="36" y="82" width="28" height="5" rx="2.5" fill="#ffd2b0"/>'},
]
TPL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{search}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik:wght@500;700;800&display=swap" rel="stylesheet">
<script src="../../lib/cloud.js"></script>
<script src="../../sfx.js"></script>
<script src="../../lib/arcade.js"></script>
</head>
<body>
<!-- Built from src/{id}.js by tools/build.py. Edit the src file, then run the build. -->
<script>
{{
{code}
}}
</script>
</body>
</html>
"""
# hub categories (tabs in the hub)
CATS = {
 "pvp":"crown-grab sumo-ring rps-royale blob-royale marble-mayhem tank-tussle stick-brawl chair-scramble hot-potato turbo-lanes critter-derby fast-fingers quick-draw ghost-hunt band-boom",
 "team":"bvg color-wars arm-wrestle snowball-fight hoop-duel four-in-a-row rocket-race kingdom-clash penalty-kings",
 "chat":"high-wire slime-escape galaxy titan-raid rocket-hype zombie-siege bubble-pop lava-rise tower-stack treasure-dig count-up maze-run tic-tac-chat star-catcher hype-train snake-vote flappy-flock clean-sweep sleepy-giant stair-climb",
 "quiz":"brain-blitz math-sprint word-rush higher-lower color-trap emoji-memory odd-one-out secret-number emoji-riddle true-false geo-quiz mystery-animal word-chain word-five sketch-guess word-search top-answers gap-words",
 "fun":"pet-pal fishing-frenzy pixel-canvas fortune-orb this-or-that"}
CAT_OF = {g:c for c,ids in CATS.items() for g in ids.split()}
NEW = set("high-wire slime-escape word-five marble-mayhem blob-royale sketch-guess band-boom top-answers stair-climb clean-sweep chair-scramble word-search tank-tussle sleepy-giant fortune-orb gap-words stick-brawl".split())
games = list(FIXED)
# keep the hub order (the !game numbers) from the last build; new games go at the end
try: ORDER = {g["id"]:i for i,g in enumerate(json.loads((ROOT/"games.json").read_text()))}
except FileNotFoundError: ORDER = {}
for f in sorted((ROOT/"src").glob("*.js"), key=lambda p: (ORDER.get(p.stem, 9999), p.stem)):
    src = f.read_text()
    meta = dict(re.findall(r"^// (\w+): (.*)$", src, re.M))
    gid = f.stem
    out = ROOT/"games"/gid
    out.mkdir(parents=True, exist_ok=True)
    (out/"index.html").write_text(TPL.format(title=html.escape(meta["title"]), search=html.escape(meta.get("search", meta["about"])), id=gid, code=src))
    games.append({"id":gid,"name":meta["title"],"about":meta["about"],"tag":meta.get("tag","Game"),"path":f"../games/{gid}/","art":meta.get("art","")})
for g in games:
    g["cat"] = CAT_OF.get(g["id"], "fun")
    if g["id"] in NEW: g["new"] = True
(ROOT/"games.json").write_text(json.dumps(games, ensure_ascii=False, indent=1))
print(len(games), "games")
