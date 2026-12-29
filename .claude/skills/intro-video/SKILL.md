---
name: intro-video
description: Make, change or re-render the makeui intro film (the 32-second 3D video where an indigo ball bounces through the library and becomes the dot on the i). Use it when someone asks for a change to the intro video, a new cut, a short clip, a still from it, new music, or when the number of pieces or a screen in the film is out of date.
---

# The makeui intro film

32.4 seconds, 1920x1080, 60 frames a second, with sound. The finished file is `intro-v/makeui-intro.mp4`. That folder is not in git, so keep a copy of the file somewhere safe.

Everything that makes the film is in `film/`, next to this file. There is no video editor and no ffmpeg: a hidden Chrome draws each frame with three.js and packs the MP4, and node works out the music. The film is a function of time, `film.pose(seconds)`, so any moment can be drawn on its own.

## Commands

Run them inside `film/`. The first time, run `npm install` there (three and mediabunny, nothing else). Results go to `film/out/`, which git ignores.

| Command | What you get | Takes about |
| --- | --- | --- |
| `node film.mjs sheet 1.3,5.4,18.4` | Stills at those seconds, `out/sheet.png` | 20 s |
| `node film.mjs sheet all` | The whole film as 80 small stills | 30 s |
| `node film.mjs music` | `out/music.wav`, and its measurements | 15 s |
| `node film.mjs render` | The picture, in 9 parts of 4 seconds | 35 min |
| `node film.mjs render 3 4` | Only parts 3 and 4 (12 s to 20 s) | 4 min a part |
| `node film.mjs join` | Parts and music together, `out/makeui-intro.mp4` | 30 s |
| `node film.mjs look <file.mp4>` | Stills and facts read back from a finished file | 40 s |
| `node film.mjs all` | Music, render, join and look | 40 min |
| `node film.mjs capture [names]` | New pictures of the real screens. Needs the site on localhost:3000 | 5 s each |

Times are from a laptop with Intel UHD graphics.

## How to make a change

1. Change the source. The table below says where.
2. Draw stills around that moment with `sheet` and look at them. Take several, 0.05 s apart, when something moves fast. This is where mistakes show: something leaving the picture, a white thing on white, a label over an object.
3. If you moved an event, run `music`. The sounds follow the picture by themselves, because `film.js` calls `hear(beat, kind)` at the same place.
4. Render only the parts you changed, then `join`, then `look`.
5. Copy the result to `intro-v/makeui-intro.mp4`.
6. Bring this file up to date: the timeline, and a line under "Decisions" if someone chose something.

Render in the background, one Chrome at a time. On a machine with 8 GB a second one makes both crawl.

## Where things are

| File | What it holds |
| --- | --- |
| `src/film.js` | The timeline, the ball, the camera, the labels, the opening, the bouncing, the fast pieces, the globe and the name. `COUNT` is the number of pieces |
| `src/pieces.js` | The 27 pieces, modelled one by one. `act(u)` is what a piece does `u` seconds after the ball hits it |
| `src/city.js` | The street of real screens, the page that stacks up, light turning to dark |
| `src/ai.js` | The dark chapter |
| `src/kit.js` | Easing, springs, plastic, rounded shapes, text |
| `src/main.js` | The light, motion blur, glow, and the stills |
| `src/score.js` | The notes: which sound each kind of event makes, and the chords under it |
| `music.mjs` | The instruments, the room, the volume, and the measurements |
| `src/encode.js` | Frames to MP4, joining the parts, reading a file back |
| `assets/screens/` | Pictures of the real screens. `l-` is light, `d-` is dark |

## Timeline

One beat is 0.4 s (150 a minute). Source files count in beats.

| Beats | Seconds | What happens |
| --- | --- | --- |
| 0 to 6 | 0 to 2.4 | The ball falls into a white floor, pieces splash up and are pulled back in |
| 6 to 10 | 2.4 to 4 | "Touch anything", the ball is the full stop |
| 10 to 30 | 4 to 11.8 | One piece a beat: Button, Switch, Checkbox, Slider, Calendar, Rating, Bar chart, Reactions, Activity rings, Color picker, Folder stack, Keycap keyboard, Toast, Dialog, Cart fly, Now playing, Glass magnifier |
| 30 to 34 | 11.8 to 13.6 | "Stack anything", then into the ball |
| 34 to 42 | 13.6 to 16.8 | A dive into a city of real screens: Inbox triage, Kanban board, Week calendar, Metrics dashboard |
| 42 to 47.5 | 16.8 to 19 | A page stacks up: Footer, Pricing, Hero section, Header. Then "Light and dark" |
| 47.5 to 51 | 19 to 20.4 | "Ask anything", in the dark |
| 51 to 57.5 | 20.4 to 23 | Agent handoffs, AI workflow, Voice orb, AI chat |
| 57.5 to 62.5 | 23 to 25 | Ten pieces, half a beat each |
| 62.5 to 67 | 25 to 26.8 | Everything bursts out and becomes a globe, "293 pieces" |
| 67 to 72 | 26.8 to 28.8 | The ball writes "makeui" and stays as the dot on the i |
| 72 to 81 | 28.8 to 32.4 | "293 React pieces. Copy one, and it's yours." and makeui.xyz |

## Common changes

- **The number of pieces changed.** Set `COUNT` in `src/film.js`. Parts 6, 7 and 8.
- **A screen looks different now.** Start the site, run `capture <name>`, render parts 3 and 4.
- **A new piece in the bouncing part.** Model it in `src/pieces.js` with the shapes from `kit.js`, then swap its name into the list of steps in `src/film.js`. Keep one piece a beat, so the music still fits.
- **A different last line or address.** The labels at beats 72.6 and 73.6 in `src/film.js`. Parts 7 and 8.
- **Quieter or livelier music.** The `bars(...)` lines at the end of `src/score.js` set kick, bass, hats and pads for each chapter.

## Rules for the look

- Original work only. The rhythm comes from a reference film, but no logo, picture, model or sound of anyone else goes in.
- Only pieces that are really in the library, under their real names.
- White, soft and clean. No outlines. Glow only in the dark chapter.
- The ball is always in the picture. The eye follows it from the first frame to the last.
- The music stays gentle: D major, marimba and bells, nothing harsh.

## Good to know

- A script cannot hear. `music` checks loudness, clipping, balance and whether the notes land on their beats. A person has to listen before a new score goes out.
- This Chrome encodes sound at 192 kbps at most.
- Chrome labels the video level 4.0. `join` corrects it to 4.2, which is right for 1080p at 60 frames.
- Noise in `music.mjs` goes through a filter that stays stable at every pitch. An earlier one blew up on bright whooshes and silenced the rest of the track, so `music` now stops with an error if any voice breaks.

## Decisions

- The ball, not a cursor or a hand, leads through the film. It ends as the dot on the i.
- The paper plane in the film is indigo, because a white one vanishes on white.
