"use client";

import * as React from "react";

import { Rating } from "@/components/ui/rating";

export default function Demo() {
  const [value, setValue] = React.useState(4);
  return (
    <div className="flex flex-col items-center gap-5">
      <Rating label="Rate your order" size={36} value={value} onValueChange={setValue} />
      <span className="flex items-center gap-2 text-sm text-body">
        <Rating readOnly size={16} value={4.6} label="Average rating" />
        4.6 from 218 people
      </span>
    </div>
  );
}
