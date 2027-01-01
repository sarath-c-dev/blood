# NIGHTFALL

A two-minute comic-book action film: 177 cuts at 180 beats per minute. The choreography, camera and cloth are computed by a [Blood](main.blood) program. The picture is drawn live with WebGL and the score is synthesised in the browser.

**Contains flashing light.** It measures under the common guideline of three flashes a second over a quarter of the picture, but take care if you are sensitive to it.

## Watch it

Download `Nightfall.html` and double-click it. It is one self-contained file for Edge or Chrome and works offline. It needs about ten to twenty seconds to load, mostly to mix the score.

| Key | Action |
|---|---|
| Space | Play or pause |
| R | Replay |
| M | Mute |
| F | Fullscreen |
| Left / Right | Seek one second |
| Shift + Left / Right | Step one frame |

## Change it

Every shot is one line in `edit.blood` or `duel.blood`: who does which move, when the blow lands, where the camera starts and travels, and the effects. A beat is 8 frames and a bar is 32.

    Cut { name: "kick", n: 16, place: .Yard, who: .Kick, hit: 6, freeze: 3, az: -16.0, daz: 26.0, el: -7.0, d: 4.2, foes: [struck(2,.Fly)], word: "KRAK!" }

- `n` is the length in frames and `hit` the frame of contact.
- `az`, `el` and `d` place the camera around the subject. `daz`, `del` and `dd` move it during the shot.
- `struck` puts an enemy exactly where the blow will land.

| File | Role |
|---|---|
| `edit.blood`, `duel.blood` | The shot list and the camera operator |
| `moves.blood` | Poses, fight moves and reach |
| `cape.blood` | Cloth simulation |
| `main.blood` | Runs everything and writes `Nightfall.html` |
| `reel_tests.blood` | Tests: timing, contact, footing, camera and cloth |
| `lens.js` | WebGL renderer, camera and finishing effects |
| `cast.js`, `sets.js` | Characters, props and locations |
| `comic.js` | Weather, sparks, ink frames, panels and lettering |
| `sound.js`, `player.js` | Score, effects and playback |
| `first-cut/`, `comic-cut/` | Sources of the two earlier 30-second versions |

## Rebuild it

Uses Blood 0.0.28. `blood.cmd` is the launcher in the parent folder; use your own install elsewhere.

    ..\blood.cmd check
    ..\blood.cmd test
    ..\blood.cmd build nightfall.main -o score.exe
    .\score.exe

If only the JavaScript, `screen.html` or the art changed, `.\score.exe` alone is enough.

## Export an MP4 later

`Nightfall.ready` turns `true` when loading ends. `Nightfall.renderFrame(i)` draws frame `i` (0 to 2879) at 1920 x 1080 and returns the canvas; save it before asking for the next. `Nightfall.audio()` returns `{rate, L, R}` at 32,000 Hz. The script that saves `frame-0000.png` to `frame-2879.png` and `mix.wav` has not been written yet. Once those files exist:

    ffmpeg -framerate 24 -start_number 0 -i frame-%04d.png -i mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 120 Nightfall.mp4
