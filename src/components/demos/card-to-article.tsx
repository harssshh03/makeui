"use client";

import { CardToArticle } from "@/components/ui/card-to-article";

export default function Demo() {
  return (
    <CardToArticle title="The lake that keeps still" note="A morning walk, four minutes" image={{ src: "/images/nature/lake-1600.avif", alt: "Boats on a green lake below grey cliffs" }}>
      <p>Come before nine. After that the first boats go out, and the water forgets how to be a mirror.</p>
      <p>The path starts behind the boathouse. It is flat for a while, then it is not. When you reach the second bench you have seen the best part, but nobody ever turns back there.</p>
      <p>Bring something warm. The sun reaches this side of the valley last, and it does not hurry.</p>
    </CardToArticle>
  );
}
