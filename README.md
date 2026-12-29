<p align="center">
  <a href="https://www.makeui.xyz/launch-video/makeui-launch.mp4">
    <img src="public/launch-video/makeui-launch.webp" width="100%" alt="The makeui launch film: the m tile stays in the middle while the world around it changes on every beat" />
  </a>
</p>

<h1 align="center">makeui</h1>

<p align="center">
  293 React components, blocks, screens and AI pieces for Tailwind CSS.<br />
  Try them live, copy one command, and the code is yours.
</p>

<p align="center">
  <a href="https://www.makeui.xyz"><b>makeui.xyz</b></a> ·
  <a href="https://www.makeui.xyz/components">Components</a> ·
  <a href="https://www.makeui.xyz/blocks">Blocks</a> ·
  <a href="https://www.makeui.xyz/screens">Screens</a> ·
  <a href="https://www.makeui.xyz/ai">AI</a> ·
  <a href="https://www.makeui.xyz/launch-video/makeui-launch.mp4">Watch with sound</a>
</p>

## Use a piece

Every piece installs with the shadcn CLI into a project with React and Tailwind CSS v4:

```bash
npx shadcn@latest add https://makeui.xyz/r/button.json
```

The file lands in your project, written in TypeScript, and you change it as you like. Put the name of any piece in place of `button`. Its page on the site has the live demo, the code and the props.

For AI tools, there is [`/llms.txt`](https://www.makeui.xyz/llms.txt), and every page is also plain Markdown at `/components/<name>.md`.

## Run the site

```bash
pnpm install
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | The site on `localhost:3000` |
| `pnpm build` and `pnpm start` | The production site |
| `pnpm typecheck` and `pnpm lint` | The checks |
| `pnpm registry` | Rebuilds the catalog and the install files. Runs before every build too |

Built with Next.js 16, React 19, Tailwind CSS v4, [Motion](https://motion.dev), [Base UI](https://base-ui.com) and [Phosphor](https://phosphoricons.com).

## Find your way

```
content/pieces.json        the list of all pieces, and which shelf each one is on
src/components/ui          the pieces: what people install
src/components/demos       one small demo for each piece
src/components/landing     the front page
src/components/docs        the library pages
src/components/site        header, footer, search, sound
src/app                    the routes
public/r                   the install files (written by pnpm registry)
.claude/skills/launch-film how the film above is made, in code
```

## Add a piece

1. Write it in `src/components/ui/<name>.tsx`. Put a comment on every prop: the props table comes from them.
2. Write a small demo in `src/components/demos/<name>.tsx`.
3. Add a line to `content/pieces.json` and run `pnpm registry`.

Do not edit `public/r`, `src/lib/generated` or `src/components/demos/index.tsx` by hand.

<details>
<summary>Settings, all optional</summary>

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your own address, for links and install commands |
| `VERCEL_ACCESS_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Shows page views from Vercel Web Analytics in the footer |

</details>

## License

[MIT](LICENSE). Use the pieces in anything, also in paid work.

Some things in this repository belong to others: the Geist fonts ([OFL](src/app/fonts/OFL-geist-mono.txt)), the nature photos ([Unsplash License](https://unsplash.com/license)), and the brand names and logos in the demos, which are trademarks of their owners.
