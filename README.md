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

## Game hub, sound and CPU players

- **Game hub (50 games, pick one):** https://satoshiheck.github.io/galaxy-defender/menu/  ·  to add a game, put a file in `src/` and run `python3 tools/build.py`.
- Streamer chat switch: add `?host=yourusername` to the hub link, then type `!game 1`, `!game 2` or `!game menu` in your LIVE chat.
- Music and sound effects are made in code (`sfx.js`), original, no copyrighted songs. Press S to mute. Options: `?vol=50`, `?music=off`, `?sfx=off`.
- 🤖 CPU players play when nobody has played for 45 seconds. They are clearly labelled, never send power-ups, never show on leaderboards and leave when real viewers play. `?bots=off` turns them off.
