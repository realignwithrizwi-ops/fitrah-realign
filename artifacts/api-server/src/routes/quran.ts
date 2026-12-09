import { Router, type IRouter } from "express";
import {
  GetQuranApiStatusResponse,
  GetQuranReflectionParams,
  GetQuranReflectionResponse,
} from "@workspace/api-zod";
import {
  getQuranIntegrationStatus,
  getQuranReflectionForOption,
} from "../lib/quranFoundationClient";

const router: IRouter = Router();

router.get("/quran/status", (_req, res) => {
  const status = getQuranIntegrationStatus();
  const payload = GetQuranApiStatusResponse.parse(status);
  res.json(payload);
});

router.get("/quran/:optionId", async (req, res) => {
  const parsedParams = GetQuranReflectionParams.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Invalid option ID" });
    return;
  }

  const reflection = await getQuranReflectionForOption(
    parsedParams.data.optionId,
  );
  if (!reflection) {
    res.status(404).json({ error: "Unknown reflection option" });
    return;
  }

  const payload = GetQuranReflectionResponse.parse(reflection);
  res.json(payload);
});

export default router;
