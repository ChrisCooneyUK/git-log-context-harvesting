import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findByUsername } from "../userStore";
import { User } from "../types";

const SECRET = process.env.JWT_SECRET || "dev-secret-do-not-use-in-prod";
const TTL = "12h";

export async function login(username: string, password: string): Promise<string | null> {
  const user = findByUsername(username);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  return jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: TTL });
}

export interface JwtPayload {
  sub: number;
  role: "admin" | "user";
  iat: number;
  exp: number;
}

export function verify(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function userFromPayload(p: JwtPayload): User | null {
  const { findById } = require("../userStore");
  return findById(p.sub) ?? null;
}
