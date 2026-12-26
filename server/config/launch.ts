// Launch scope. One city, a handful of live categories, everything else is
// "coming soon" and opens up based on real user votes.
// Keep in sync with src/constants/index.ts on the frontend.

export const LAUNCH_CITY = "Bhopal";

export const LIVE_CATEGORY_IDS = ["football", "cricket", "badminton", "running", "gaming"] as const;

export const UPCOMING_CATEGORIES = [
  { id: "basketball", label: "Basketball" },
  { id: "tennis", label: "Tennis" },
  { id: "cycling", label: "Cycling" },
  { id: "hiking", label: "Hiking" },
  { id: "travel", label: "Travel" },
  { id: "party", label: "Party" },
] as const;

export const UPCOMING_CATEGORY_IDS: string[] = UPCOMING_CATEGORIES.map((c) => c.id);

export function isLiveCategory(id: string): boolean {
  return (LIVE_CATEGORY_IDS as readonly string[]).includes(id);
}
