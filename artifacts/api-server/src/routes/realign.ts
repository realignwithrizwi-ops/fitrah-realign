import { Router, type IRouter } from "express";
import {
  GetRealignVerseQueryParams,
  GetRealignVerseResponse,
} from "@workspace/api-zod";
import {
  getRealignVerseByReference,
  isKnownVerseReference,
} from "../lib/quranFoundationClient";

const router: IRouter = Router();

router.get("/realign/verse", async (req, res) => {
  const parsedQuery = GetRealignVerseQueryParams.safeParse(req.query);
  if (!parsedQuery.success) {
    res.status(404).json({ error: "Verse reference is required" });
    return;
  }

  const reference = parsedQuery.data.reference.trim();
  if (!reference || !isKnownVerseReference(reference)) {
    res.status(404).json({ error: "Verse reference not found" });
    return;
  }

  const verse = await getRealignVerseByReference(reference);
  if (!verse) {
    res.status(404).json({ error: "Verse unavailable" });
    return;
  }

  const payload = GetRealignVerseResponse.parse(verse);
  res.set("Cache-Control", "no-store");
  res.json(payload);
});

export default router;
