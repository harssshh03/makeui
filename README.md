<p align="center">
  <a href="https://www.makeui.xyz/launch-video/makeui-launch.mp4">
    <img src="public/launch-video/makeui-launch.webp" width="100%" alt="The makeui launch film. Click to watch it with sound." />
  </a>
</p>

<h1 align="center">makeui</h1>

<p align="center">
  293 React components, blocks, screens and AI pieces for Tailwind CSS.<br />
  Copy one command, and the code is yours.
</p>

<p align="center">
  <a href="https://www.makeui.xyz"><b>Website</b></a> ·
  <a href="https://www.makeui.xyz/components">Components</a> ·
  <a href="https://www.makeui.xyz/blocks">Blocks</a> ·
  <a href="https://www.makeui.xyz/screens">Screens</a> ·
  <a href="https://www.makeui.xyz/ai">AI</a>
</p>

## Install

```bash
npx shadcn@latest add https://makeui.xyz/r/button.json
```

Put the name of any piece in place of `button`. You need React 19 and Tailwind CSS v4.

## Run it locally

```bash
pnpm install
pnpm dev
```

The site opens on `localhost:3000`.

<details>
<summary><b>Add a piece</b></summary>
<br />

1. Write it in `src/components/ui/<name>.tsx`, with a comment on every prop. The props table comes from them.
2. Write a small demo in `src/components/demos/<name>.tsx`.
3. Add a line to `content/pieces.json` and run `pnpm registry`.
4. Check it with `pnpm typecheck` and `pnpm lint`.

`pnpm registry` writes `public/r`, `src/lib/generated` and `src/components/demos/index.tsx`, so do not edit those by hand.

</details>

<details>
<summary><b>Settings</b></summary>
<br />

All of them are optional.

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your own address, for links and install commands |
| `VERCEL_ACCESS_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Page views from Vercel Web Analytics |

</details>

## License

[MIT](LICENSE), also for paid work. The [Geist fonts](src/app/fonts/OFL-geist-mono.txt), the [Unsplash photos](https://unsplash.com/license) and the brand logos in the demos belong to their owners.
