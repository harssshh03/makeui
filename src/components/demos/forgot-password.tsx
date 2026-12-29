"use client";

import { ForgotPassword } from "@/components/ui/forgot-password";

export default function Demo() {
  return <ForgotPassword back={{ label: "I remember it now", href: "#in" }} onSend={() => new Promise((done) => setTimeout(done, 900))} />;
}
