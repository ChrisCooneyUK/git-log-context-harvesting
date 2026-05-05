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
  if (password.length < 8) {
    return res.status(400).json({ error: "password must be at least 8 chars" });
  }
  if (username.length > 32 || !/^[a-zA-Z0-9_-]+$/.test(username)) {
    return res.status(400).json({ error: "username must be 1-32 chars: letters, digits, _ or -" });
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
  const result = await login(username, password);
  const dur = Date.now() - startedAt;
  const logger = require("../logger");
  if (!result) {
    logger.info("login failed", username, `${dur}ms`);
    return res.status(401).json({ error: "invalid credentials" });
  }
  logger.info("login ok", username, `${dur}ms`);
  res.json(result);
});

router.get("/users", (req: Request, res: Response) => {
  const { requireAdminInline } = require("../middleware/auth");
  if (!requireAdminInline(req as any, res)) return;
  const users = readUsers().map(u => ({ id: u.id, username: u.username, role: u.role }));
  res.json(users);
});

export default router;
