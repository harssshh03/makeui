"use client";

import { InboxTriage } from "@/components/ui/inbox-triage";

const MAILS = [
  { id: "1", from: "Sofia Lind", subject: "The contract, one small question", time: "9:42", body: ["I read it on the ferry. Everything is fine except the date: could we start on the first instead of the fifth?", "If yes, I sign today."] },
  { id: "2", from: "Tom Ito", subject: "Red gloves", time: "9:15", body: ["Do you still have the red gloves in large? I promised my brother a pair and he has not stopped asking."] },
  { id: "3", from: "Ruth Cole", subject: "Thirty children and one notebook", time: "8:50", body: ["We tried it with the class on Friday. Two of them wrote about a snail for an hour.", "Can every child have their own colour?"] },
  { id: "4", from: "Leo Martin", subject: "Lunch at the harbour?", time: "8:31", body: ["The new place has soup. I have a table at twelve, tell me if you are in."] },
  { id: "5", from: "Post office", subject: "A parcel is waiting for you", time: "Yesterday", body: ["Bring something with your name on it. We are open until six."] },
  { id: "6", from: "Dev Patel", subject: "The server took a nap", time: "Yesterday", body: ["Four minutes, at three in the night. Nobody noticed but me. I wrote down what happened."] },
];

export default function Demo() {
  return <InboxTriage mails={MAILS} />;
}
