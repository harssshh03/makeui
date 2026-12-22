export type Contribution = {
  date: string;
  count: number;
  level: number;
};

interface GitHubContributionsResponse {
  total?: {
    lastYear?: number;
  };
  contributions?: unknown;
}

function isContribution(value: unknown): value is Contribution {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.date === "string" &&
    typeof entry.count === "number" &&
    typeof entry.level === "number"
  );
}

/**
 * Fetches the last year of GitHub contributions for a user on the server,
 * cached for 24 hours via Next.js data cache.
 *
 * Uses the third-party API: https://github-contributions-api.jogruber.de
 * Returns `null` if the request fails, the user is not found, or the payload is empty.
 */
export async function getContributions(
  username: string,
): Promise<Contribution[] | null> {
  const trimmed = username.trim();
  if (!trimmed) return null;

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(trimmed)}?y=last`,
      {
        next: { revalidate: 86400 },
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (!res.ok) return null;

    const json = (await res.json()) as GitHubContributionsResponse;
    if (!Array.isArray(json.contributions)) return null;

    const valid = json.contributions.filter(isContribution);
    return valid.length > 0 ? valid : null;
  } catch {
    return null;
  }
}
