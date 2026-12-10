import { Router, type IRouter } from "express";
import {
  GetRealignVerseQueryParams,
  GetRealignVerseResponse,
} from "@workspace/api-zod";
import {
  getRealignVerseByReference,
  getReferenceForOption,
} from "../lib/quranFoundationClient";

const router: IRouter = Router();

function isDevReferenceModeAllowed(): boolean {
  return (
    process.env["NODE_ENV"] === "development" &&
    !process.env["REPLIT_DEPLOYMENT"]
  );
}

router.get("/realign/verse", async (req, res) => {
  const parsedQuery = GetRealignVerseQueryParams.safeParse(req.query);
  if (!parsedQuery.success) {
    res.status(404).json({ error: "No verse reference available" });
    return;
  }

  const { option, reference: devReference } = parsedQuery.data;

  let resolvedReference: string | null = null;

  if (devReference && devReference.trim().length > 0) {
    if (!isDevReferenceModeAllowed()) {
      res.status(404).json({ error: "Not available" });
      return;
    }
    resolvedReference = devReference.trim();
  } else if (option && option.trim().length > 0) {
    resolvedReference = getReferenceForOption(option.trim());
  }

  if (!resolvedReference) {
    res.status(404).json({ error: "No reference configured for this option" });
    return;
  }

  const verse = await getRealignVerseByReference(resolvedReference);
  if (!verse) {
    res.status(404).json({ error: "Verse unavailable" });
    return;
  }

  const payload = GetRealignVerseResponse.parse(verse);
  res.json(payload);
});

export default router;
