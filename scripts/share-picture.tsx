/*
 * The picture people see when they share the front page, made of real pieces.
 * To take it again: copy this file to src/app/share/page.tsx, open /share in a window of 1200 by 630, save the picture
 * as src/assets/share-home.jpg and delete the copy.
 */
"use client";

import MarketTerminal from "@/components/demos/market-terminal";
import { ColorPicker } from "@/components/ui/color-picker";
import { TicketTear } from "@/components/ui/ticket-tear";
import { gloss } from "@/components/ui/kit";
import { GoogleMeet } from "@/components/ui/brand-marks";
import { cn } from "@/lib/utils";

const nothing = () => {};

function Bar({ tone, title, time, mark, className }: { tone: string; title: string; time: string; mark: React.ReactNode; className: string }) {
  return (
    <div style={{ "--c": tone } as React.CSSProperties} className={cn(gloss, "absolute flex h-15 items-center gap-3 rounded-full pr-2 pl-6 text-fg", className)}>
      <span className="text-[17px] font-semibold tracking-[-0.02em]">{title}</span>
      <span className="flex-1 text-[15px] text-body">{time}</span>
      <span className="grid size-11 place-items-center rounded-full bg-white shadow-[0_2px_6px_rgb(20_20_60/.16)] [&_svg]:size-6">{mark}</span>
    </div>
  );
}

export default function Page() {
  return (
    <div className="light fixed inset-0 z-[9999] overflow-hidden bg-[radial-gradient(90%_120%_at_78%_10%,#a5a8ff,transparent_60%),linear-gradient(120deg,#5a5ee8,#6c70f1_45%,#8f93ff)] text-fg" style={{ width: 1200, height: 630 }}>
      <div className="absolute top-13 left-16 flex items-center gap-3.5 text-[34px] font-semibold tracking-[-0.045em] text-white">
        <svg width="50" height="50" viewBox="0 0 32 32">
          <rect x="1" y="1" width="30" height="30" rx="9" fill="#fff" />
          <path d="M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23M16 15.5a3.75 3.75 0 0 1 7.5 0V23" fill="none" stroke="#5f63ea" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        makeui
      </div>
      <h1 className="display absolute bottom-13 left-16 m-0 text-[82px] !leading-[0.98] text-white">
        Interfaces
        <br />
        that feel
        <br />
        finished
      </h1>

      <div className="absolute inset-0 [perspective:2200px]">
        <div className="absolute top-[46px] left-[590px] origin-top-left [transform:rotateX(14deg)_rotateY(-20deg)_rotateZ(5deg)] [transform-style:preserve-3d]">
          <div className="h-[672px] w-[1080px] overflow-hidden rounded-[28px] bg-ground p-3 shadow-[0_50px_90px_-20px_rgb(20_20_90/.55)] [zoom:.86]">
            <MarketTerminal />
          </div>
        </div>
      </div>
      <div className="absolute top-[326px] left-[500px] -rotate-6 [zoom:.98]">
        <div className="w-[420px]">
          <TicketTear title="Stars, from the roof" place="Old lighthouse" when="Fri 18 Sep, 21:30" seat="4B" used={false} onUsedChange={nothing} />
        </div>
      </div>
      <div className="absolute top-[250px] left-[930px] rotate-5 rounded-[2rem] bg-white p-6 shadow-[0_40px_70px_-20px_rgb(20_20_90/.55)]">
        <ColorPicker value="#6c70f1" onValueChange={nothing} className="w-52" />
      </div>
      <Bar tone="#ff7a45" title="Design review" time="10:30" mark={<GoogleMeet />} className="top-[524px] left-[600px] w-78 rotate-3" />
    </div>
  );
}
