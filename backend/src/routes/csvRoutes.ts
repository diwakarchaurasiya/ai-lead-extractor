import { Router } from "express";
import { processCsv } from "../controllers/csvController";

const router = Router();

router.post("/process-csv", processCsv);

export default router;
