"use client";

import { SignUp } from "@/components/ui/sign-up";

export default function Demo() {
  return (
    <SignUp
      title="Start a notebook"
      image={{ src: "/images/nature/cove-1600.avif", alt: "A small boat in a green cove" }}
      gets={["Every feature for 30 days", "No card, no calls", "Keep your notes if you leave"]}
      onSignUp={() => new Promise((done) => setTimeout(done, 1100))}
      foot={
        <>
          Have one already?{" "}
          <a href="#in" className="font-medium text-fg underline decoration-line-strong underline-offset-4">
            Open it
          </a>
        </>
      }
    />
  );
}
