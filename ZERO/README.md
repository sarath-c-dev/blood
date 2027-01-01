# ZERO

An original animated superhero short: 160 seconds, 32 shots, 4,800 frames at 30 fps, 1920 × 1080. A [Blood](main.blood) program works out every pose, contact, fold of cloth and camera move. The browser draws the result with WebGL and plays a score made in code. There are no downloaded pictures, sounds or fonts.

**Contains flashing light and fast camera moves.** Take care if you are sensitive to them.

## Watch it

Double-click `ZERO.html`. It is one file, works offline and takes 5 to 15 seconds to load. Use Edge or Chrome.

| Key | Action |
|---|---|
| Space | Play or pause |
| C | Subtitles on or off |
| M / F / R | Mute / fullscreen / replay |
| Left, Right | One second back or forward |
| Shift + Left, Right | One frame |
| B | Show joints and palm contacts |

Finished videos are in `output/`: `ZERO.mp4` has no subtitles in the picture, `ZERO_subtitled.mp4` has them. `previews/` holds the proof sequence (00:28 to 00:46) at full and half speed.

[Compare the original and revised frames](previews/ZERO_before_after.jpg) to see the changes to the faces, costumes, fruit stall and scanner.

## Add your narration

1. Record each line on its own. A phone is fine.
2. Name the files by number, `01.m4a` to `29.m4a`. `wav`, `mp3`, `aac`, `ogg` and `webm` also work.
3. Put them in `narration/` and run `.\reel.exe`. Missing numbers are simply skipped.

Each file starts at the time below, and loudness is matched for you. The music already steps back at these times. Mouths move on the spoken lines; Aadi's private narration (VO) keeps his mouth closed.

| File | Starts | Room | Who | Line |
|---|---|---|---|---|
| 01 | 0:00.35 | 3.2 s | Aadi (VO) | The first time I did this, I broke a window. |
| 02 | 0:04.25 | 2.7 s | Aadi (VO) | Everybody's born with one power. |
| 03 | 0:07.10 | 2.5 s | Aadi (VO) | Six tests. Still zero. |
| 04 | 0:10.30 | 2.1 s | Aadi (VO) | I got very good at stairs. |
| 05 | 0:12.90 | 2.8 s | Aadi (VO) | Veer waited at the top. Every day. |
| 06 | 0:16.40 | 1.7 s | Aadi (VO) | My sister got weather. |
| 07 | 0:19.00 | 1.3 s | Aadi (VO) | Very local. |
| 08 | 0:22.10 | 2.8 s | Tara | When you learn to fly, take me above it. |
| 09 | 0:25.05 | 1.1 s | Aadi | Tara, I can't— |
| 10 | 0:26.30 | 1.3 s | Tara | I said when. |
| 11 | 0:28.40 | 2.1 s | Veer | Zero! Show them your trick. |
| 12 | 0:30.75 | 0.8 s | Aadi | Which one? |
| 13 | 0:32.00 | 1.2 s | Veer | Getting back up. |
| 14 | 0:39.10 | 1.3 s | Aadi | I didn't mean to. |
| 15 | 0:44.35 | 1.4 s | Aadi | Veer! You okay? |
| 16 | 0:46.50 | 1.6 s | Veer | You caught my punch. |
| 17 | 0:48.65 | 1.8 s | Tara | Do you do anything else? |
| 18 | 0:54.25 | 1.4 s | Aadi | Apparently. |
| 19 | 0:56.30 | 2.2 s | Aadi (VO) | Whatever hit me, I could keep. |
| 20 | 0:59.05 | 1.7 s | Aadi (VO) | Or give back. |
| 21 | 1:04.05 | 1.5 s | Tara | Okay. My turn. |
| 22 | 1:14.00 | 2.6 s | Tara | Aadi... where's the rest of the moon? |
| 23 | 1:22.40 | 1.6 s | Aadi | I still owe you a ride. |
| 24 | 1:24.20 | 1.7 s | Tara | Then come back. |
| 25 | 1:54.00 | 2.4 s | Aadi (VO) | I could still get clear. |
| 26 | 1:58.05 | 2.5 s | Aadi (VO) | She couldn't. |
| 27 | 2:22.40 | 1.8 s | Veer | That's Aadi. |
| 28 | 2:27.55 | 1.8 s | Aadi | Going up? |
| 29 | 2:36.65 | 1.4 s | Tara | Oh, come ON. |

Three laughs are left for real people, because a made-up laugh sounds wrong: one of Veer's friends at 0:33, Aadi upside down at 0:55.5, and both children from 2:36.5 across the cut to the title. Add a laugh to the end of files 18 and 29, or lay them in with a video editor.

To narrate in a video editor instead, import `output/ZERO.mp4`, `subtitles/ZERO_English.srt` and your recordings.

## Inspect a frame, a range or a shot

Add one of these to the end of the address of `ZERO.html`:

| Address | Shows |
|---|---|
| `#frame=1104` | One frame, paused |
| `#range=840-1380&speed=0.5` | A range on a loop at half speed |
| `#shot=07&speed=0.25&bones=1` | One shot, with joints and contacts drawn |

## Save an MP4

Press the download button in the player. The browser's own encoder writes H.264 and AAC, so nothing needs installing. It takes around ten minutes and the tab must stay open. Subtitles are included if they are switched on.

## Rebuild it

Uses Blood 0.0.28. `blood.cmd` is the launcher two folders up, beside `nightfall`.

    ..\..\blood.cmd check
    ..\..\blood.cmd test
    ..\..\blood.cmd build zero.main -o reel.exe
    .\reel.exe

If you only changed JavaScript, `screen.html` or the narration, `.\reel.exe` alone is enough. `.\reel.exe survey` lists any hand or foot that cannot reach its mark.

| File | Role |
|---|---|
| `shots.blood` | The cut list and every camera |
| `opening.blood`, `acting.blood`, `roof.blood`, `battle.blood`, `ending.blood` | The performances, in film time |
| `rig.blood` | Skeleton, reach, feet and eyelines |
| `faces.blood` | Lines, mouth shapes and blinks |
| `cloth.blood`, `dredger.blood` | The cape, and the creature's timing |
| `checks.blood` | Tests: timing, contacts, feet, reach, cloth, beams |
| `lens.js` | Renderer, light, shadows and focus |
| `wardrobe.js`, `people.js` | How each person is built, then joints, loose cloth and hair, and faces |
| `places.js`, `beast.js`, `heavens.js` | City, Dredger, sky and orbit |
| `effects.js`, `sound.js` | Effects, score and sound |
| `export.js`, `player.js`, `screen.html` | MP4 writer and player |
| `SCRIPT.txt`, `ZERO_timeline.json` | The original script and timing |
