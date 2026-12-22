"use client";

import * as React from "react";

const BODY =
  "M12 48 C12 30 28 12 48 8 C62 5 80 10 90 26 Q93 30 88 31 C84 22 72 18 62 24 C68 32 72 40 70 48 Z";

/**
 * SantaHat sits directly on the top-left "M" mark of the MakeUI logo,
 * leaning left as if worn — never over text or badges.
 */
export function SantaHat() {
  const uid = React.useId().replace(/:/g, "");
  const redId = `${uid}-red`;
  const sideId = `${uid}-side`;
  const underId = `${uid}-under`;
  const trimId = `${uid}-trim`;
  const furId = `${uid}-fur`;
  const fuzzId = `${uid}-fuzz`;
  const softId = `${uid}-soft`;
  const clipId = `${uid}-clip`;

  return (
    <button
      type="button"
      aria-label="make it snow"
      onClick={() => window.dispatchEvent(new Event("snowstorm"))}
      className="xmas-only group absolute -top-[17px] -left-[9px] z-20 w-[34px] origin-bottom-center -rotate-[18deg] -scale-x-100 cursor-pointer border-0 bg-transparent p-0 drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.3)] transition-transform duration-300 outline-none hover:-rotate-[24deg] active:scale-95 focus-visible:ring-2 focus-visible:ring-ring/35"
    >
      <svg
        viewBox="0 0 104 70"
        fill="none"
        aria-hidden="true"
        className="block w-full overflow-visible"
      >
        <defs>
          <linearGradient id={redId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4596a" />
            <stop offset="0.45" stopColor="#d41f33" />
            <stop offset="1" stopColor="#8f1022" />
          </linearGradient>

          <linearGradient id={sideId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#2a0008" stopOpacity="0.35" />
          </linearGradient>

          <linearGradient id={underId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a0008" stopOpacity="0" />
            <stop offset="1" stopColor="#3a0008" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id={trimId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#eef3f8" />
            <stop offset="1" stopColor="#bcc8d6" />
          </linearGradient>

          <radialGradient id={furId} cx="0.38" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#edf2f7" />
            <stop offset="1" stopColor="#c3cedb" />
          </radialGradient>

          <filter id={fuzzId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed="4"
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter id={softId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>

          <clipPath id={clipId}>
            <path d={BODY} />
          </clipPath>
        </defs>

        <path d={BODY} fill={`url(#${redId})`} />

        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="104" height="60" fill={`url(#${sideId})`} />
          <rect x="0" y="34" width="104" height="16" fill={`url(#${underId})`} />

          <path
            d="M28 47 C27 35 32 23 41 15"
            stroke="#6e0a18"
            strokeWidth="1.6"
            opacity=".38"
            strokeLinecap="round"
          />
          <path
            d="M45 47 C46 37 47 29 51 21"
            stroke="#6e0a18"
            strokeWidth="1.2"
            opacity=".3"
            strokeLinecap="round"
          />
          <path
            d="M20 38 C22 28 30 18 42 12"
            stroke="#ffb1ba"
            strokeWidth="2"
            opacity=".5"
            strokeLinecap="round"
          />
          <path
            d="M60 8 C72 9 82 15 87 24"
            stroke="#ffb1ba"
            strokeWidth="1.6"
            opacity=".45"
            strokeLinecap="round"
          />
          <path
            d="M62 24 C72 18 84 22 88 31"
            stroke="#4a0610"
            strokeWidth="2"
            opacity=".4"
            strokeLinecap="round"
          />
          <path
            d="M62 24 C66 28 69 32 70 38"
            stroke="#4a0610"
            strokeWidth="1.6"
            opacity=".35"
            strokeLinecap="round"
          />
        </g>

        <g className="origin-[89px_27px] transition-transform duration-300 group-hover:rotate-[14deg]">
          <circle
            cx="91"
            cy="36"
            r="8"
            fill="#000"
            opacity=".18"
            filter={`url(#${softId})`}
          />

          <g filter={`url(#${fuzzId})`}>
            <circle cx="90" cy="35" r="7.2" fill={`url(#${furId})`} />
            <circle cx="85.5" cy="33" r="3.2" fill={`url(#${furId})`} />
            <circle cx="94.5" cy="32.5" r="3" fill={`url(#${furId})`} />
            <circle cx="94.5" cy="38.5" r="3" fill={`url(#${furId})`} />
            <circle cx="85.5" cy="38.5" r="3" fill={`url(#${furId})`} />
            <circle cx="90" cy="41" r="2.8" fill={`url(#${furId})`} />
          </g>

          <circle cx="87.5" cy="32.5" r="2" fill="#fff" opacity=".8" />
        </g>

        <rect
          x="8"
          y="46"
          width="70"
          height="15"
          rx="6"
          fill="#000"
          opacity=".16"
          filter={`url(#${softId})`}
          transform="translate(0 1.6)"
        />

        <g filter={`url(#${fuzzId})`}>
          <rect
            x="6"
            y="44"
            width="70"
            height="15"
            rx="6"
            fill={`url(#${trimId})`}
          />

          <g fill={`url(#${furId})`}>
            <circle cx="12" cy="46" r="4.4" />
            <circle cx="21" cy="44.8" r="4.6" />
            <circle cx="30" cy="44.8" r="4.6" />
            <circle cx="39" cy="44.8" r="4.6" />
            <circle cx="48" cy="44.8" r="4.6" />
            <circle cx="57" cy="44.8" r="4.6" />
            <circle cx="66" cy="44.8" r="4.6" />
            <circle cx="72" cy="46" r="4" />
            <circle cx="12" cy="58" r="4.2" />
            <circle cx="22" cy="59" r="4.4" />
            <circle cx="33" cy="59.5" r="4.4" />
            <circle cx="44" cy="59.5" r="4.4" />
            <circle cx="55" cy="59.5" r="4.4" />
            <circle cx="65" cy="59" r="4.4" />
            <circle cx="72" cy="58" r="4" />
          </g>
        </g>

        <g
          stroke="#aebbca"
          strokeWidth=".7"
          strokeLinecap="round"
          opacity=".55"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <path key={i} d={`M${10 + i * 4} ${48 + ((i * 7) % 9)}l1.6 2.2`} />
          ))}
        </g>

        <path
          d="M9 53 Q42 61 75 53"
          stroke="#b3c0cf"
          strokeWidth="1"
          fill="none"
          opacity=".6"
        />
      </svg>
    </button>
  );
}
