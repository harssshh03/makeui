import { NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET() {
  const { VERCEL_ACCESS_TOKEN, VERCEL_PROJECT_ID, VERCEL_TEAM_ID } = process.env;
  if (!VERCEL_ACCESS_TOKEN || !VERCEL_PROJECT_ID) {
    return NextResponse.json({ pageviews: null });
  }

  const params = new URLSearchParams({ projectId: VERCEL_PROJECT_ID });
  if (VERCEL_TEAM_ID) params.set("teamId", VERCEL_TEAM_ID);

  const res = await fetch(
    `https://api.vercel.com/v1/query/web-analytics/visits/count?${params}`,
    {
      headers: { Authorization: `Bearer ${VERCEL_ACCESS_TOKEN}` },
      next: { revalidate: 3600 },
    },
  );
  if (!res.ok) {
    console.error("Vercel analytics request failed", res.status);
    return NextResponse.json({ pageviews: null });
  }

  const body = await res.json();
  return NextResponse.json({ pageviews: body.data?.pageviews ?? null });
}