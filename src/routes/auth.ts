import { Router, Request, Response } from "express";
import { login } from "../services/auth";

const router = Router();

router.post("/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "username and password required" });
  }
  const token = await login(username, password);
  if (!token) return res.status(401).json({ error: "invalid credentials" });
  res.json({ token });
});

export default router;
