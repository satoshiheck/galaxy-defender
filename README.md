# Galaxy Defender

An interactive TikTok LIVE game. Viewers chat to get a ship, tap to shoot, and send gifts for power-ups.

- **Game link for TikTok LIVE Studio (Link source, 1080 x 1920):** https://satoshiheck.github.io/galaxy-defender/
- **Test mode:** https://satoshiheck.github.io/galaxy-defender/?test

The game gets live events from the helper in `helper/` (double-click `START.bat`), or from TikFinity if that's running instead.

To change the game, edit `index.html`.

## Staying within TikTok LIVE rules

- Power-ups are shown as ⚡ only. The game never shows TikTok's gift names, gift art or the word "gift".
- The power-up list only appears for 8 seconds every 45 seconds. Add `?legend=off` to hide it, or `?legend=always` to keep it on.
- Be on camera and talk to viewers. Don't leave the game running on its own.
- Don't put gift instructions in your stream title or description.
- Use `?bg=clear` so your camera shows behind the game.

## Boys vs Girls

Team battle game. Viewers type BOYS or GIRLS to join, taps push the bar, ⚡ power-ups give push, freeze, turbo and mega push. Rounds are 90 seconds.

- **Link:** https://satoshiheck.github.io/galaxy-defender/bvg/
- **Test mode:** https://satoshiheck.github.io/galaxy-defender/bvg/?test
- Options: `?time=60` for shorter rounds, `?bg=clear` for a see-through background, `?legend=always` or `?legend=off`.
- No single power-up can win a round by itself (max push is capped).

## High Wire (you balance, viewers help or troll, 3D)

- **Link:** https://satoshiheck.github.io/galaxy-defender/games/high-wire/  ·  add `?test` for test buttons.
- Open it in Chrome and capture that window in LIVE Studio (it needs your keyboard). Keep START.bat running.
- Left / right shift your weight, up runs, down crouches, C changes the camera. Slip and you hang from the wire: mash Space, and helpers' taps pull you up.
- The 3D part uses three.js (MIT, in `lib/three/`). On slow PCs it lowers its own resolution to stay smooth; `?hd` turns that off.

## Slime Escape (you play, viewers help or troll)

- **Link:** https://satoshiheck.github.io/galaxy-defender/games/slime-escape/  ·  add `?test` for test buttons.
- Open it in Chrome (it needs your keyboard) and capture that window in LIVE Studio. Keep START.bat running.
- Arrow keys or A/D run, Space jumps, Space again double jumps, C changes your look.
- Each round has a goal height. Reach it and the helpers win (+50m next time), miss it and the trolls win (-25m).
- 14 effects at ⚡ 1, 5, 10, 30, 100, 300 and 1000+, one for each team. Chat, taps and ⚡ also fill a HYPE bar.
- Viewers type HELP or TROLL, tap to charge their team, and ⚡ sends that team's power-up. ⚡ sent between rounds is saved for the next one.

## Game hub, sound and CPU players

- **Game hub (67 games in 5 categories, pick one):** https://satoshiheck.github.io/galaxy-defender/menu/  ·  to add a game, put a file in `src/` and run `python3 tools/build.py`.
- Streamer chat switch: add `?host=yourusername` to the hub link, then type `!game 1`, `!game 2` or `!game menu` in your LIVE chat.
- Music and sound effects are made in code (`sfx.js`), original, no copyrighted songs. Press S to mute. Options: `?vol=50`, `?music=off`, `?sfx=off`.
- 🤖 CPU players play when nobody has played for 45 seconds. They are clearly labelled, never send power-ups, never show on leaderboards and leave when real viewers play. `?bots=off` turns them off.

## 📱 Phone mode (go LIVE from your cellphone, no PC)

1. Open https://satoshiheck.github.io/galaxy-defender/phone/ on your phone.
2. Make a free account at eulerstream.com, create an API key, and paste it with your TikTok username. It is saved on that phone only (never in this repo).
3. In Chrome tap ⋮ → **Add to Home screen**, so the games open full screen with no address bar.
4. Start a TikTok LIVE that shares your screen, open Stream Arcade, and pick a game. Tap the faint ☰ Menu (bottom left) or type `!game 5` in your own chat to switch.

How it works: `lib/cloud.js` sees the saved key and reads your LIVE from Euler Stream's cloud instead of the PC helper. On a PC with no key saved, nothing changes. Add `?cloud=off` to any link to ignore the saved key.
