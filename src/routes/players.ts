import { Router, Request, Response } from "express";
import { playerService } from "../services/playerService";
import { createPlayerSchema } from "../schemas/player";
import { parseId } from "../lib/parseId";
import { requireAuth } from "../middleware/auth";
import { readPageOpts, paginate } from "../lib/paginate";
import { parseCsv } from "../lib/csv";
import { toCsv } from "../lib/csvWrite";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const players = q ? playerService.search(q) : playerService.list();
  if (req.query.page || req.query.pageSize) {
    return res.json(paginate(players, readPageOpts(req.query as any)));
  }
  res.json(players);
});

router.get("/:id", (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "invalid id" });
  const player = playerService.get(id);
  if (!player) return res.status(404).json({ error: "player not found" });
  res.json(player);
});

router.post("/", /* unauthenticated for now — used by signup wizard */ (req: Request, res: Response) => {
  const parsed = createPlayerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const player = playerService.create(parsed.data.name, parsed.data.email);
  res.status(201).json(player);
});

router.delete("/:id", requireAuth, (req: Request, res: Response) => {
  const ok = playerService.remove(parseInt(req.params.id));
  if (!ok) return res.status(404).json({ error: "player not found" });
  res.status(204).end();
});

router.get("/export.csv", (_req: Request, res: Response) => {
  const players = playerService.list();
  res.type("text/csv").send(toCsv(players, ["id", "name", "email"]));
});

router.post("/import", requireAuth, (req: Request, res: Response) => {
  if (typeof req.body.csv !== "string") {
    return res.status(400).json({ error: "csv body required" });
  }
  const rows = parseCsv(req.body.csv);
  const [header, ...data] = rows;
  if (!header || header[0] !== "name") {
    return res.status(400).json({ error: "expected header: name[,email]" });
  }
  const created = data
    .filter(r => r[0])
    .map(r => playerService.create(r[0], r[1] || undefined));
  res.json({ imported: created.length });
});

router.get("/:id/sessions", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { SessionRepository } = require("../sessionRepository");
  const sessions = SessionRepository.byPlayer(id);
  res.json(sessions);
});

export default router;
