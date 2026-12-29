"use client";

import * as React from "react";

import { Pagination } from "@/components/ui/pagination";

export default function Demo() {
  const [page, setPage] = React.useState(6);
  return <Pagination page={page} total={24} onPageChange={setPage} />;
}
