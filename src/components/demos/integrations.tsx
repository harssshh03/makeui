"use client";

import { LeafIcon } from "@phosphor-icons/react";
import { siAirtable, siFigma, siGithub, siGmail, siGoogledrive, siNotion } from "simple-icons";

import { Integrations } from "@/components/ui/integrations";

export default function Demo() {
  return (
    <Integrations
      title="It gets on with the others"
      text="Your notes can go where the rest of your work already is."
      logo={<LeafIcon weight="fill" className="size-1/2" />}
      apps={[
        { name: "Notion", icon: siNotion, says: "Each day becomes a page in Notion." },
        { name: "Google Drive", icon: siGoogledrive, says: "Pictures are kept in a Drive folder." },
        { name: "Gmail", icon: siGmail, says: "Send a note to yourself, or to the boss." },
        { name: "Figma", icon: siFigma, says: "Drop field photos straight on a board." },
        { name: "GitHub", icon: siGithub, says: "Broken gates become issues." },
        { name: "Airtable", icon: siAirtable, says: "Counts and sizes land in a table." },
      ]}
    />
  );
}
