"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { TicketTear } from "@/components/ui/ticket-tear";

const STARS = [[222, 19, 1.3], [250, 9, 0.8], [240, 32, 0.8], [204, 7, 0.9], [168, 5, 0.7], [118, 7, 0.9], [66, 5, 0.7], [22, 8, 0.8]] as const;

/** Printed in four inks: night, coral, butter, and the bare paper. Its light shines over the tear line. */
const Lighthouse = () => (
  <svg viewBox="0 0 399 119" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full bg-[#232c66]">
    {/* Dusk comes up in dots, as on a printed page. */}
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M${i % 2 ? 0 : 3} ${42 + i * 5.1}H402`} stroke="#dd5539" strokeWidth={0.5 + i * 0.6} strokeLinecap="round" strokeDasharray="0 6" />
    ))}
    {STARS.map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill="#f8f2e6" />
    ))}
    <path d="M273 33 399 4v66z" fill="#ffd98a" />
    <path d="M0 94h399v25H0z" fill="#152046" />
    <path d="M300 99h60M322 104h70M250 109h46M338 110h34M20 103h40M70 110h56" stroke="#ffd98a" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M352 91h20l-4.500 7h-11z" fill="#f8f2e6" />
    <path d="M361.500 71v18.500h-11zM363.500 75v14.500h7.500z" fill="#f8f2e6" />
    <path d="M204 119c10-15 26-14 36-22 9-7 46-8 58 1 10 7 16 9 25 21z" fill="#10152f" />
    <path d="M262 97 267 44h13l5 53z" fill="#f8f2e6" />
    <path d="M266 55h15l1.400 14h-17.700zM263.600 81h19.800l1.500 14h-22.800z" fill="#c23520" />
    <path d="M264 40h19v5h-19zM267 27h13v13h-13zM265 27l8.500-9 8.500 9z" fill="#10152f" />
    <path d="M269.500 29h8v9h-8z" fill="#ffd98a" />
    <path d="M271.500 88h4v9h-4z" fill="#10152f" />
  </svg>
);

export default function Demo() {
  const [used, setUsed] = React.useState(false);
  return (
    <div className="flex w-full max-w-126 flex-col items-center gap-6 sm:px-7">
      <TicketTear title="Stars, from the roof" place="Old lighthouse" when="Fri 18 Sep, 21:30" seat="4B" number="004127" art={<Lighthouse />} used={used} onUsedChange={setUsed} />
      <Btn tone="quiet" disabled={!used} onClick={() => setUsed(false)}>
        Print a new one
      </Btn>
    </div>
  );
}
