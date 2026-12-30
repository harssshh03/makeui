"use client";

import { Airtable, Figma, GitHub, Gmail, GoogleDrive, Makeui, Notion, Slack, Zoom } from "@/components/ui/brand-marks";
import { Integrations } from "@/components/ui/integrations";

export default function Demo() {
  return (
    <Integrations
      title="It gets on with the others"
      text="Send your work to the places where the rest of it already is."
      logo={<Makeui className="size-full" />}
      apps={[
        { name: "Notion", mark: <Notion />, says: "Each day becomes a page in Notion." },
        { name: "Google Drive", mark: <GoogleDrive />, says: "Pictures are kept in a Drive folder." },
        { name: "Gmail", mark: <Gmail />, says: "Send a note to yourself, or to the boss." },
        { name: "Slack", mark: <Slack />, says: "The team hears about it in Slack." },
        { name: "Figma", mark: <Figma />, says: "Field photos land straight on a board." },
        { name: "GitHub", mark: <GitHub />, says: "Broken gates become issues." },
        { name: "Airtable", mark: <Airtable />, says: "Counts and sizes land in a table." },
        { name: "Zoom", mark: <Zoom />, says: "What was said in the call is written down." },
      ]}
    />
  );
}
