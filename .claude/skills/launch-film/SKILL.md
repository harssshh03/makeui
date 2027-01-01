---
name: launch-film
description: Make, change or re-render the makeui launch film (17 seconds with music, the 3D logo locked in the middle while a new 3D world or a real piece of the library appears around it on every beat, scissors and a bin that make two of the cuts, and dancing muses before it ends on the logo). Use it when someone asks for a launch or intro video, a change to the film, a new world, a new cut, a short clip, a still from it, new music, the moving picture in the README, the pictures people see when they share a link (opengraph images), or when the number of pieces or a piece in the film is out of date.
---

# The makeui launch film

17 seconds, 60 frames a second, with sound, in 2560x1440 and 1920x1080. What people see is in `public/launch-video/`:

| File | What it is for | In git |
| --- | --- | --- |
| `makeui-launch.mp4` | 1080p. The site serves it, and the README links to it | yes |
| `makeui-launch.webp` | A silent moving picture, at the top of the README | yes |
| `makeui-launch-1440p.mp4` | The best one, to upload to X, YouTube or Product Hunt | no |

**The idea.** The logo never leaves the middle. On every beat the whole world around it changes, and it is made of whatever that world is made of: keys, water, sprinkles, grass, pencils, sand. Then the worlds become the real product, and the pieces of the library make the cuts themselves: scissors cut the picture in two and the next one is behind it, and a picture is crumpled up and thrown in the bin. It ends on the name.

**How it is made.** No video editor, no ffmpeg, no stock footage. A hidden Chrome makes every frame.

- *The first part* is 3D. `src/places.js` builds 12 worlds with three.js. `src/lens.js` takes 32 slightly different pictures for each frame and averages them, which gives soft shadows, a real depth of field and motion blur.
- *Two scenes in the middle* are 3D as well, in `src/scenes.js`. They print a picture of the page on paper (`plates`) and cut it or crumple it, in the way the pieces `cut-paste` and `paper-bin` do.
- *The rest* is a page of the site, `src/film.tsx`, with the real components in it. `src/clock.js` replaces the clock of the page, so every frame can take as long as it needs.
- *The logo* on that page is 3D too. `src/tile.js` builds it, and the same lens photographs it on its own for every frame, with nothing behind it.
- *The music* is worked out in node, sample by sample. Every cut has a note, and every world sounds like its material.

`src/cuts.js` is the one timetable. The page, the 3D pictures and the music all read it, so nothing can drift apart.

## Commands

Run them inside `film/`. The first time, run `npm install` there. Results go to `film/out/`, which git ignores. Everything that shows the page needs the site in development, with `npm run dev`. If it is not on port 3000, set `SITE`, for example `SITE=http://localhost:3001`.

| Command | What you get | Takes about |
| --- | --- | --- |
| `node film.mjs worlds all` | The 3D pictures of the 12 worlds and the two long scenes, `out/worlds/` | 25 min |
| `node film.mjs worlds pool,sand` | Only these worlds | 50 s each |
| `node film.mjs plates` | The pictures of the page that `snip` and `bin` print on paper, `out/plates/`. Needs `stage` first | 2 min |
| `node film.mjs worlds pool quick` | One rough still of each, `out/sheet.png`. `0.1/0.5/0.8` in place of `quick` gives three moments | 5 s each |
| `node film.mjs tiles` | The logo for every frame of the page, `out/tiles/` | 6 min |
| `node film.mjs tiles 3.5,8.75` | The logo at those seconds, side by side, `out/sheet.png` | 10 s |
| `node film.mjs stage` | The film as a page of the site, `/film`. Run it again after every change to `film.tsx` or `cuts.js` | at once |
| `node film.mjs sheet 3.7,5.3,8.2 [width]` | Stills at those seconds, `out/sheet.png` | 1 to 3 min |
| `node film.mjs sheet all` | The whole film as 48 small stills | 3 min |
| `node film.mjs music` | `out/music.wav`, and its measurements | 15 s |
| `node film.mjs shoot [from] [to]` | Every frame between those seconds, `out/frames/` | 5 min for all |
| `node film.mjs strip 5.8 6.4 0.05 [width]` | Frames that are already shot, side by side. The best way to check how something moves | 5 s |
| `node film.mjs render [from] [to]` | The frames as video, both sizes at once. With seconds, only the 8-second parts they are in | 3 to 4 min for all |
| `node film.mjs join` | Video and music together, `out/makeui-film.mp4` and `out/makeui-film-1080.mp4` | 10 s |
| `node film.mjs preview` | The moving picture for the README, `out/makeui-film.webp` | 30 s |
| `node film.mjs look [file.mp4]` | Stills and facts read back from a finished file | 20 s |
| `node film.mjs all` | Music, shoot, render, join, preview and look. It uses the worlds and the logos that are already shot | 10 min |
| `node film.mjs share all` | The five pictures for shared links, `out/share/`. Also one by its name, `share home`, and rough with `quick` behind it | 2 min |
| `node film.mjs strike` | Takes the page out of the site. **Always do this at the end**: `/film` must not go live | at once |

Times are from a laptop with Intel UHD graphics and 8 GB of memory. Do one of these at a time, and no build of the site beside it.

If something fails with "Failed to fetch", look at the free space of the drive first: the hidden Chrome keeps its files in `out/chrome/`. Whatever is left in there afterwards can be deleted.

`out/` is not in git. On a new computer, run `stage`, `plates`, `worlds all` and `tiles` once, in this order, before `all`.

## How to make a change

1. A world: change it in `src/places.js`, look at it with `worlds <name> quick`, then shoot it with `worlds <name>`. A long scene is in `src/scenes.js`. When the scene before it changes, or the one that the scissors uncover, run `plates` first.
2. When something happens, or how the logo stands and turns: change `src/cuts.js`, then `tiles` and `stage`.
3. Anything else from 3.5 seconds on: change `src/film.tsx`, never the copy in `src/app/film/`. Then `stage`.
4. Draw stills around that moment with `sheet` and look at them. Take several, 0.05 s apart, when something moves fast.
5. Run `all`, or only `shoot` with the seconds that you changed, then `render` with the same seconds, `join`, `preview` and `look`. Run `music` too if a moment moved. The sounds follow by themselves.
6. Copy the three results to `public/launch-video/` under the names above, and `strike`.
7. Bring this file up to date.

**The pictures for shared links** are made of the same material: `src/share.js` has one 3D scene each for the front page, components, blocks, screens and AI. Run `share`, look at them, and copy them from `out/share/` to `src/assets/share/`. The site prints the titles on them, in `src/lib/og.tsx`. Then put the new date in every `opengraph-image.tsx` that shows a changed picture: that gives the picture a new address, and without one X goes on showing the old picture.

## Where things are

| Where | What it holds |
| --- | --- |
| `src/cuts.js` | Every cut and its look, the order of the worlds and how long each one stays, and how the logo moves (`pose`) |
| `src/places.js` | The 12 worlds of this film |
| `src/scenes.js` | The two long 3D scenes: the scissors (`snip`) and the bin (`bin`) |
| `src/worlds.js` | The 12 worlds of the film before (bricks, windows, chocolate and so on, ready to be used again), the helpers that every world needs, and `glyph`, the m of the logo |
| `solid` in `src/worlds.js` | The shape behind the tile, the letter and every block with a soft edge. It works out the direction of the surface exactly. Do not go back to `ExtrudeGeometry` for things that shine: its edges break the light into scratches |
| `src/tile.js` | The logo as a thing: gradient, m, light, and its five looks |
| `src/share.js` | The five scenes for shared links. The front page is `hole`: a mouse pointer with a tail that sneaks up on the tile |
| `src/cast.js` | Turns a flat drawing (a letter, the mouse pointer) into a plastic piece with soft edges and real holes. No part of a drawing may be thinner than twice its `side` |
| `src/lens.js` | The camera: light, depth of field, motion blur |
| `SCENES` in `src/film.tsx` | One line for each scene of the page: the ground, the two words, and what is behind the logo |
| `PIECES` in `src/film.tsx` | The pieces in the ring around the number. A new piece that people should see goes in here, with `room` for how wide it is |
| `CROWD` in `src/film.tsx` | Where the dancing muses stand. `stage` takes the code that draws them out of `muse-trail.tsx`, so they are always the muse of the library. Never redraw it here |
| `COUNT` in `src/film.tsx` | The number of pieces. Take it from `content/pieces.json` |
| `events` at the end of `src/film.tsx` | Every moment that makes a sound |
| `src/score.js` | The notes, the sound of each material, and what the band plays |
| `music.mjs` | The instruments, the room, the volume and the measurements |
| `SIZES` in `film.mjs` | The two sizes of the video, and how much data each one gets |
| `src/encode.js` | Pictures to MP4 and WebP, joining the parts, reading a file back |

## Timeline

One beat is 0.5 s (120 a minute).

| Seconds | What happens | Music |
| --- | --- | --- |
| 0 | The logo lands on violet, guide lines run out from it | One hit |
| 0.5 to 3.5 | Twelve worlds, 0.25 s each: keys, pool, sprinkles, city, buttons, grass, pencils, sand, balls, pins, cups, planes | It builds up |
| 3.5 | "296 pieces." in a ring of pieces that turns around the logo | The drop |
| 4.5 | Scissors cut that picture in two, over the logo like over a hill. The halves fall apart, and the next scene is behind them | The band goes on, and every snip is heard |
| 6 | The market screen, in the dark | |
| 6.5 | "Light, dark." One screen, half in each | |
| 7.5 | "One command." It is typed, and the shell answers | The beat stops |
| 8.5 | That picture is crumpled up (9), flies over the rim and lands in the bin (9.5) | The band holds its breath and comes back with the landing |
| 10 | "Make it yours." The logo changes four times | Full band |
| 11 | Four screens, 0.25 s each: board, month, shop, inbox | |
| 12 | "Your turn." A crowd of muses dances, and one lands on the logo | The dance, and a run-up |
| 13.5 | The guide lines are back, then the name comes out from behind the logo, "Interfaces that feel finished", makeui.xyz | Home. The last hit is at 15 s |

## Rules that keep it good

- The logo stays in the exact middle, at the same size, until 14 s. The eye has one place to rest, so everything else may change fast.
- It is always the real logo: the gradient, the round corners, the raised m. Never a flat square.
- Look at the logo at twice its size before you shoot all of it. Clean light on the edge, a soft shadow under the m, no dots and no steps.
- Every world fills the whole picture to its corners. No small thing on an empty ground.
- Cut on the beat, never between. Nothing fades.
- Words are few and big, and stand left and right of the logo.
- Show the real pieces, never a drawing of them.
- Make our own worlds and our own words. Films that inspire us show how to do it, not what to show.
- A script can measure the music but not hear it. Ask a person to listen before it goes out. The preview in VS Code has no sound for these files; use a browser or a player.
