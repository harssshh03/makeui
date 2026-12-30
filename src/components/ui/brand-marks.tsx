import * as React from "react";
import { siDiscord, siDogecoin, siGithub, siNextdotjs, siNotion, siReact, siShadcnui, siTailwindcss, siTypescript, siVercel } from "simple-icons";

/* The marks of the apps and coins people know, in their own colours. Each one belongs to its owner. */

type MarkProps = { className?: string };
const mark = (name: string, viewBox: string, shapes: React.ReactNode) =>
  Object.assign(
    function Mark({ className }: MarkProps) {
      return (
        <svg viewBox={viewBox} aria-hidden="true" className={className}>
          {shapes}
        </svg>
      );
    },
    { displayName: name },
  );

export const GoogleMeet = mark(
  "GoogleMeet",
  "0 -7.75 87.5 87.5",
  <>
    <path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z" />
    <path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z" />
    <path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z" />
    <path fill="#2684fc" d="M20.5 20.5H0v31h20.5z" />
    <path fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32zM49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z" />
    <path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z" />
  </>,
);

export const GoogleDrive = mark(
  "GoogleDrive",
  "0 -4.65 87.3 87.3",
  <>
    <path fill="#0066da" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" />
    <path fill="#00ac47" d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0-1.2 4.5h27.5z" />
    <path fill="#ea4335" d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" />
    <path fill="#00832d" d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" />
    <path fill="#2684fc" d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" />
    <path fill="#ffba00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" />
  </>,
);

export const Gmail = mark(
  "Gmail",
  "52 31 88 88",
  <>
    <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
    <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
    <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
    <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
    <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
  </>,
);

export const Figma = mark(
  "Figma",
  "-9.5 0 57 57",
  <>
    <path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
    <path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
    <path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
    <path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
    <path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
  </>,
);

export const Airtable = mark(
  "Airtable",
  "0 -15 200 200",
  <>
    <path fill="#fcb400" d="M90.039 12.368 24.079 39.66c-3.667 1.519-3.63 6.729.062 8.192l66.235 26.266a24.58 24.58 0 0 0 18.12 0l66.236-26.266c3.69-1.463 3.729-6.673.062-8.192l-65.96-27.293a24.58 24.58 0 0 0-18.795 0" />
    <path fill="#18bfff" d="M105.312 88.46v65.617c0 3.12 3.147 5.258 6.048 4.108l73.806-28.648a4.42 4.42 0 0 0 2.79-4.108V59.813c0-3.121-3.147-5.258-6.048-4.108l-73.806 28.648a4.42 4.42 0 0 0-2.79 4.108" />
    <path fill="#f82b60" d="m88.078 91.846-21.904 10.576-2.224 1.075-46.238 22.155c-2.93 1.414-6.672-.722-6.672-3.978V60.088c0-1.178.604-2.195 1.414-2.96a5 5 0 0 1 1.12-.84c1.104-.663 2.68-.84 4.02-.31l70.11 27.777c3.565 1.414 3.845 6.408.375 8.09" />
    <path fill="#000" opacity=".25" d="m88.078 91.846-21.904 10.576-53.72-45.295a5 5 0 0 1 1.12-.839c1.104-.663 2.68-.84 4.02-.31l70.11 27.778c3.565 1.414 3.845 6.408.375 8.09" />
  </>,
);

export const Slack = mark(
  "Slack",
  "0 0 24 24",
  <>
    <path fill="#e01e5a" d="M5.1 15.2a2.5 2.5 0 1 1-2.5-2.5h2.5zm1.3 0a2.5 2.5 0 0 1 5 0v6.3a2.5 2.5 0 1 1-5 0z" />
    <path fill="#36c5f0" d="M8.9 5.1a2.5 2.5 0 1 1 2.5-2.5v2.5zm0 1.3a2.5 2.5 0 0 1 0 5H2.6a2.5 2.5 0 1 1 0-5z" />
    <path fill="#2eb67d" d="M18.9 8.9a2.5 2.5 0 1 1 2.5 2.5h-2.5zm-1.3 0a2.5 2.5 0 0 1-5 0V2.6a2.5 2.5 0 1 1 5 0z" />
    <path fill="#ecb22e" d="M15.1 18.9a2.5 2.5 0 1 1-2.5 2.5v-2.5zm0-1.3a2.5 2.5 0 0 1 0-5h6.3a2.5 2.5 0 1 1 0 5z" />
  </>,
);

export const Zoom = mark(
  "Zoom",
  "0 0 24 24",
  <>
    <rect width="24" height="24" rx="6.2" fill="#0b5cff" />
    <path fill="#fff" d="M4.6 8.1h7.7c1.3 0 2.3 1 2.3 2.3v5.5H6.9c-1.3 0-2.3-1-2.3-2.3zm10.9 3 3.1-2.2c.4-.3.9 0 .9.4v5.4c0 .4-.5.7-.9.4l-3.1-2.2z" />
  </>,
);

export const Notion = mark("Notion", "0 0 24 24", <path fill="currentColor" d={siNotion.path} />);
export const GitHub = mark("GitHub", "0 0 24 24", <path fill="currentColor" d={siGithub.path} />);
export const ReactJs = mark("ReactJs", "0 0 24 24", <path fill="#0ba8d4" d={siReact.path} />);
export const NextJs = mark("NextJs", "0 0 24 24", <path fill="currentColor" d={siNextdotjs.path} />);
export const Tailwind = mark("Tailwind", "0 0 24 24", <path fill="#06b6d4" d={siTailwindcss.path} />);
export const TypeScript = mark("TypeScript", "0 0 24 24", <path fill="#3178c6" d={siTypescript.path} />);
export const Vercel = mark("Vercel", "0 0 24 24", <path fill="currentColor" d={siVercel.path} />);
export const Shadcn = mark("Shadcn", "0 0 24 24", <path fill="currentColor" d={siShadcnui.path} />);
export const Discord = mark("Discord", "0 0 24 24", <path fill="#5865f2" d={siDiscord.path} />);

const Coin = ({ color }: { color: string }) => <circle cx="16" cy="16" r="16" fill={color} />;

export const Bitcoin = mark(
  "Bitcoin",
  "0 0 32 32",
  <>
    <Coin color="#f7931a" />
    <path fill="#fff" d="M23.19 14.02c.31-2.1-1.28-3.22-3.47-3.97l.71-2.85-1.73-.43-.69 2.77-1.39-.33.7-2.78-1.74-.43-.71 2.84-3.49-.87-.46 1.85s1.28.3 1.25.31c.7.18.83.64.8 1.01l-1.94 7.78c-.09.21-.3.53-.8.41.02.03-1.26-.31-1.26-.31l-.86 2 3.29.83-.72 2.87 1.74.43.71-2.84 1.39.36-.71 2.83 1.74.43.72-2.87c2.97.56 5.2.34 6.14-2.35.76-2.16-.04-3.41-1.6-4.22 1.14-.26 2-1.01 2.23-2.56zm-3.98 5.58c-.54 2.16-4.18.99-5.36.7l.96-3.83c1.18.3 4.96.88 4.4 3.13zm.54-5.61c-.49 1.97-3.52.97-4.5.72l.87-3.47c.98.24 4.14.7 3.63 2.75z" />
  </>,
);

export const Ethereum = mark(
  "Ethereum",
  "0 0 32 32",
  <>
    <Coin color="#627eea" />
    <g fill="#fff">
      <path fillOpacity=".602" d="M16.498 4v8.87l7.497 3.35z" />
      <path d="M16.498 4L9 16.22l7.498-3.35z" />
      <path fillOpacity=".602" d="M16.498 21.968v6.027L24 17.616z" />
      <path d="M16.498 27.995v-6.028L9 17.616z" />
      <path fillOpacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z" />
      <path fillOpacity=".602" d="M9 16.22l7.498 4.353v-7.701z" />
    </g>
  </>,
);

export function Solana({ className }: MarkProps) {
  const id = React.useId();
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <linearGradient id={id} x1="8" y1="23" x2="24" y2="9" gradientUnits="userSpaceOnUse">
        <stop stopColor="#9945ff" />
        <stop offset=".5" stopColor="#5497d5" />
        <stop offset="1" stopColor="#14f195" />
      </linearGradient>
      <Coin color="#0c0c12" />
      <path fill={`url(#${id})`} d="M10.4 9.3a.9.9 0 0 1 .63-.26h13.1c.4 0 .6.48.32.76l-2.6 2.6a.9.9 0 0 1-.63.26H8.12a.45.45 0 0 1-.32-.76zM10.4 19.6a.9.9 0 0 1 .63-.26h13.1c.4 0 .6.48.32.76l-2.6 2.6a.9.9 0 0 1-.63.26H8.12a.45.45 0 0 1-.32-.76zM21.85 14.43a.9.9 0 0 0-.63-.26H8.12a.45.45 0 0 0-.32.76l2.6 2.6c.17.17.4.26.63.26h13.1c.4 0 .6-.48.32-.76z" />
    </svg>
  );
}

export const Xrp = mark(
  "Xrp",
  "0 0 32 32",
  <>
    <Coin color="#23292f" />
    <path fill="#fff" d="M23.07 8h2.89l-6.02 5.96a5.62 5.62 0 0 1-7.89 0L6.04 8h2.89l4.57 4.52a3.56 3.56 0 0 0 5 0zM8.9 24.56H6l6.05-5.99a5.62 5.62 0 0 1 7.89 0L26 24.56h-2.9l-4.6-4.56a3.56 3.56 0 0 0-5 0z" />
  </>,
);

export const Dogecoin = mark(
  "Dogecoin",
  "0 0 24 24",
  <>
    <circle cx="12" cy="12" r="11.6" fill="#fff" />
    <path fill="#c2a633" d={siDogecoin.path} />
  </>,
);

/** Our own mark: an “m” of two arches on a soft violet tile. */
export function Makeui({ className }: MarkProps) {
  const id = React.useId();
  const arches = { d: "M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23", fill: "none", strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="1 1 30 30" aria-hidden="true" className={className}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#b5b8fb" />
        <stop offset=".55" stopColor="#8285f5" />
        <stop offset="1" stopColor="#6c70f1" />
      </linearGradient>
      <rect x="1" y="1" width="30" height="30" rx="9" fill={`url(#${id})`} />
      <path {...arches} stroke="#1e1b6b" strokeOpacity=".35" transform="translate(0 .9)" />
      <path {...arches} stroke="#fff" />
    </svg>
  );
}
