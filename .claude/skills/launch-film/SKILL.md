---
name: launch-film
description: Make, change or re-render the makeui launch film (15 seconds with music, the logo tile locked in the middle while a new 3D world or a real piece of the library appears around it on every beat, ending on the logo). Use it when someone asks for a launch or intro video, a change to the film, a new world, a new cut, a short clip, a still from it, new music, or when the number of pieces or a piece in the film is out of date.
---

# The makeui launch film

15 seconds, 1920x1080, 60 frames a second, with sound. The finished file is `intro-v/makeui-film.mp4`. That folder is not in git, so keep a copy of the file somewhere safe.

**The idea.** The m tile never leaves the middle. On every beat the whole world around it changes, and the tile is made of whatever that world is made of: toy bricks, light switches, chocolate, paper, wool. Then the worlds become the real product, words shoot out from behind the tile, and it ends on the name.

**How it is made.** No video editor, no ffmpeg, no stock footage. A hidden Chrome makes every frame.

- *The first half* is 3D. `src/worlds.js` builds 12 worlds with three.js. `src/lens.js` takes 32 slightly different pictures for each frame and averages them, which gives soft shadows, a real depth of field and motion blur.
- *The second half* is a page of the site, `src/film.tsx`, with the real components in it. `src/clock.js` replaces the clock of the page, so every frame can take as long as it needs.
- *The music* is worked out in node, sample by sample. Every cut has a note, and every world sounds like its material.

## Commands

Run them inside `film/`. The first time, run `npm install` there. Results go to `film/out/`, which git ignores. For everything except `worlds`, the site has to run in development, with `npm run dev`. If it is not on port 3000, set `SITE`, for example `SITE=http://localhost:3001`.

| Command | What you get | Takes about |
| --- | --- | --- |
| `node film.mjs worlds all` | The 3D pictures of all 12 worlds, `out/worlds/` | 8 min |
| `node film.mjs worlds knit,chip` | Only these worlds | 40 s each |
| `node film.mjs worlds knit quick` | One rough still of each, `out/sheet.png`. `0.1/0.5/0.8` in place of `quick` gives three moments | 5 s each |
| `node film.mjs stage` | The second half as a page of the site, `/film`. Run it again after every change to `film.tsx` | at once |
| `node film.mjs sheet 3.7,5.3,8.2 [width]` | Stills at those seconds, `out/sheet.png` | 0.5 to 2 min |
| `node film.mjs sheet all` | The whole film as 48 small stills | 2 min |
| `node film.mjs music` | `out/music.wav`, and its measurements | 15 s |
| `node film.mjs shoot [from] [to]` | Every frame between those seconds, `out/frames/` | 3 min for all |
| `node film.mjs strip 5.8 6.4 0.05 [width]` | Frames that are already shot, side by side. The best way to check how something moves | 5 s |
| `node film.mjs render` | The frames as video | 1 min |
| `node film.mjs join [file.mp4]` | Video and music together, `out/makeui-film.mp4` | 10 s |
| `node film.mjs look <file.mp4>` | Stills and facts read back from a finished file | 20 s |
| `node film.mjs all` | Music, shoot, render, join and look. It uses the worlds that are already shot | 5 min |
| `node film.mjs strike` | Takes the page out of the site. **Always do this at the end**: `/film` must not go live | at once |

Times are from a laptop with Intel UHD graphics and 8 GB of memory. Do one of these at a time, and no build of the site beside it.

`out/` is not in git. On a new computer, run `worlds all` once before `all`.

## How to make a change

1. A world: change it in `src/worlds.js`, look at it with `worlds <name> quick`, then shoot it with `worlds <name>`.
2. Anything from 3.5 seconds on: change `film/src/film.tsx`, never the copy in `src/app/film/`. Then `stage`.
3. Draw stills around that moment with `sheet` and look at them. Take several, 0.05 s apart, when something moves fast.
4. Run `all`, or only `shoot` with the seconds that you changed, then `render`, `join` and `look`. Run `music` too if a moment moved. The sounds follow by themselves.
5. Copy `out/makeui-film.mp4` to `intro-v/`, and `strike`.
6. Bring this file up to date.

## Where things are

| Where | What it holds |
| --- | --- |
| `WORLD_FRAMES`, `WORLDS_AT` in `film.mjs` | The order of the worlds, how long each one stays, and when they start |
| `src/worlds.js` | The 12 worlds. `worlds-out.js` puts them on the page that takes the pictures |
| `src/lens.js` | The camera: light, depth of field, motion blur |
| `SCENES` in `src/film.tsx` | One line for each scene of the second half: when it starts, the ground, the two words, the tile, and what is behind it |
| `ROWS` in `src/film.tsx` | The pieces around the number |
| `COUNT` in `src/film.tsx` | The number of pieces. Take it from `content/pieces.json` |
| `events` at the end of `src/film.tsx` | Every moment that makes a sound |
| `src/score.js` | The notes, the sound of each material, and what the band plays |
| `music.mjs` | The instruments, the room, the volume and the measurements |
| `src/encode.js` | Pictures to MP4, joining the parts, reading a file back |

## Timeline

One beat is 0.5 s (120 a minute).

| Seconds | What happens |
| --- | --- |
| 0 | The tile lands on violet, guide lines run out from it |
| 0.5 to 3.5 | Twelve worlds, 0.25 s each: bricks, windows, chocolate, notes, pads, glaze, discs, paints, chip, knit, puzzle, letters |
| 3.5 | "293 pieces." between two rows of the library |
| 4.5 | "Press it." Rings run out from the tile |
| 5 | The market screen, in the dark |
| 5.5 | "Light, dark." One screen, half in each |
| 6 | "Real springs." The curve that things move on |
| 6.5 | The week calendar |
| 7 | "It listens." The voice orb |
| 7.5 | "One command." It is typed |
| 8.5 | "Make it yours." The tile changes four times |
| 9.5 | "Don't start from zero." |
| 10.5 | "Start from here." |
| 11.5 | The tile makes room, the name comes out from behind it, "Interfaces that feel finished", makeui.xyz |

## Rules that keep it good

- The tile stays in the exact middle, at the same size, until 12 s. The eye has one place to rest, so everything else may change fast.
- Every world fills the whole picture to its corners. No small thing on an empty ground.
- Cut on the beat, never between. Nothing fades.
- Words are few and big, and stand left and right of the tile.
- Show the real pieces, never a drawing of them.
- Make our own worlds and our own words. Films that inspire us show how to do it, not what to show.
- A script can measure the music but not hear it. Ask a person to listen before it goes out.
