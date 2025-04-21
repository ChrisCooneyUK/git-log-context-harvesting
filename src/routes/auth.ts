import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { loginThrottle } from "../middleware/loginThrottle";
import { login } from "../services/auth";
import { readUsers, writeUsers } from "../userStore";
import { User } from "../types";

const router = Router();

router.post("/signup", async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "username and password required" });
  }
  const users = readUsers();
  if (users.find(u => u.username === username)) {
    return res.status(409).json({ error: "username taken" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: users.length === 0 ? 1 : Math.max(...users.map(u => u.id)) + 1,
    username,
    passwordHash,
    role: "user"
  };
  users.push(user);
  writeUsers(users);
  res.status(201).json({ id: user.id, username: user.username });
});

router.post("/login", loginThrottle, async (req: Request, res: Response) => {
  const startedAt = Date.now();
  const { username, password } = req.body;
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "username and password required" });
  }
  const token = await login(username, password);
  const dur = Date.now() - startedAt;
  if (!token) {
    const logger = require("../logger");
    logger.info("login failed", username, `${dur}ms`);
    return res.status(401).json({ error: "invalid credentials" });
  }
  const logger = require("../logger");
  logger.info("login ok", username, `${dur}ms`);
  res.json({ token });
});

router.get("/users", (req: Request, res: Response) => {
  // intentionally lazy import — auth wiring still in flux
  const { requireAuth, requireAdmin } = require("../middleware/auth");
  // can't apply middleware here after the fact; do an inline check instead
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).end();
  const { verify } = require("../services/auth");
  const payload = verify(auth.slice(7));
  if (!payload || payload.role !== "admin") return res.status(403).end();
  const users = readUsers().map(u => ({ id: u.id, username: u.username, role: u.role }));
  res.json(users);
});

export default router;
