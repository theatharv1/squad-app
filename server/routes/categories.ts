import { Router } from "express";
import { db, schema } from "../db/index.js";
import { and, eq, sql } from "drizzle-orm";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import {
  LAUNCH_CITY,
  LIVE_CATEGORY_IDS,
  UPCOMING_CATEGORIES,
  UPCOMING_CATEGORY_IDS,
} from "../config/launch.js";

const router = Router();

async function voteCounts(): Promise<Map<string, number>> {
  const rows = await db
    .select({
      category: schema.categoryVotes.category,
      votes: sql<number>`count(*)::int`,
    })
    .from(schema.categoryVotes)
    .where(eq(schema.categoryVotes.city, LAUNCH_CITY))
    .groupBy(schema.categoryVotes.category);
  return new Map(rows.map((r) => [r.category, r.votes]));
}

// GET /api/categories
// Live categories plus coming-soon categories with real vote counts.
router.get("/", optionalAuth, async (req, res) => {
  try {
    const counts = await voteCounts();

    let mine = new Set<string>();
    if (req.user) {
      const rows = await db
        .select({ category: schema.categoryVotes.category })
        .from(schema.categoryVotes)
        .where(and(
          eq(schema.categoryVotes.userId, req.user.userId),
          eq(schema.categoryVotes.city, LAUNCH_CITY),
        ));
      mine = new Set(rows.map((r) => r.category));
    }

    const upcoming = UPCOMING_CATEGORIES
      .map((c) => ({
        id: c.id,
        label: c.label,
        votes: counts.get(c.id) || 0,
        voted: mine.has(c.id),
      }))
      .sort((a, b) => b.votes - a.votes);

    res.json({ city: LAUNCH_CITY, live: LIVE_CATEGORY_IDS, upcoming });
  } catch (err) {
    console.error("Get categories error:", err);
    res.status(500).json({ error: "Failed to get categories" });
  }
});

// POST /api/categories/:id/vote
// Toggles the current user's vote for a coming-soon category.
router.post("/:id/vote", requireAuth, async (req, res) => {
  try {
    const category = String(req.params.id);
    if (!UPCOMING_CATEGORY_IDS.includes(category)) {
      return res.status(400).json({ error: "Not a coming-soon category" });
    }
    const userId = req.user!.userId;

    const removed = await db
      .delete(schema.categoryVotes)
      .where(and(
        eq(schema.categoryVotes.userId, userId),
        eq(schema.categoryVotes.category, category),
        eq(schema.categoryVotes.city, LAUNCH_CITY),
      ))
      .returning({ category: schema.categoryVotes.category });

    let voted = false;
    if (removed.length === 0) {
      await db
        .insert(schema.categoryVotes)
        .values({ userId, category, city: LAUNCH_CITY })
        .onConflictDoNothing();
      voted = true;
    }

    const [{ votes }] = await db
      .select({ votes: sql<number>`count(*)::int` })
      .from(schema.categoryVotes)
      .where(and(
        eq(schema.categoryVotes.category, category),
        eq(schema.categoryVotes.city, LAUNCH_CITY),
      ));

    res.json({ id: category, voted, votes });
  } catch (err) {
    console.error("Vote category error:", err);
    res.status(500).json({ error: "Vote failed" });
  }
});

export default router;
