/**
 * Onda Finance — Custom Express API Server
 * Replaces json-server with real JWT authentication.
 *
 * Endpoints:
 *   POST  /auth/login     — returns { token, user }
 *   POST  /auth/register  — creates user, returns { token, user }
 *   GET   /auth/me        — returns decoded JWT payload
 *   GET   /transfers      — JWT-protected, supports ?_sort=-date
 *   POST  /transfers      — JWT-protected
 *   GET   /account        — JWT-protected
 *   PATCH /account        — JWT-protected
 */

import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { readFileSync, writeFileSync } from "fs";

const SECRET = process.env.JWT_SECRET ?? "onda-finance-dev-secret";
const PORT   = Number(process.env.PORT ?? 3001);
const DB     = "./db.json";

const app = express();
app.use(cors());
app.use(express.json());

// ─── DB helpers ───────────────────────────────────────────────────────────────

/** @returns {Record<string, any>} */
function readDb() {
  return JSON.parse(readFileSync(DB, "utf-8"));
}

/** @param {Record<string, any>} db */
function writeDb(db) {
  writeFileSync(DB, JSON.stringify(db, null, 2));
}

// ─── Seed demo user on first run ──────────────────────────────────────────────

(function seed() {
  const db = readDb();
  if (!Array.isArray(db.users)) db.users = [];
  if (!db.users.find((u) => u.email === "demo@onda.com")) {
    db.users.push({
      id: "1",
      email: "demo@onda.com",
      name: "Demo User",
      password: bcrypt.hashSync("password123", 10),
    });
    writeDb(db);
    console.log("  ✔ Demo user seeded: demo@onda.com / password123");
  }
})();

// ─── Auth helpers ─────────────────────────────────────────────────────────────

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    SECRET,
    { expiresIn: "24h" }
  );
}

/**
 * Express middleware — validates Bearer JWT.
 * Attaches decoded payload to req.user.
 */
function authenticate(req, res, next) {
  const auth = req.headers.authorization ?? "";
  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided." });
  }
  try {
    req.user = jwt.verify(auth.slice(7), SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token expired or invalid." });
  }
}

// ─── Auth routes ──────────────────────────────────────────────────────────────

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const db = readDb();
  const user = (db.users ?? []).find((u) => u.email === email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const { password: _pwd, ...safeUser } = user;
  res.json({ token: signToken(safeUser), user: safeUser });
});

app.post("/auth/register", (req, res) => {
  const { email, password, name } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const db = readDb();
  if (!Array.isArray(db.users)) db.users = [];

  if (db.users.find((u) => u.email === email)) {
    return res.status(409).json({ message: "Email already registered." });
  }

  const user = {
    id: Date.now().toString(),
    email,
    name: name || email.split("@")[0],
    password: bcrypt.hashSync(password, 10),
  };
  db.users.push(user);
  writeDb(db);

  const { password: _pwd, ...safeUser } = user;
  res.status(201).json({ token: signToken(safeUser), user: safeUser });
});

app.get("/auth/me", authenticate, (req, res) => {
  res.json(req.user);
});

// ─── Protected data routes ────────────────────────────────────────────────────

// GET /transfers  (supports ?_sort=-date)
app.get("/transfers", authenticate, (req, res) => {
  const db = readDb();
  let list = [...(db.transfers ?? [])];

  const sortParam = req.query._sort;
  if (sortParam) {
    const desc  = sortParam.startsWith("-");
    const field = desc ? sortParam.slice(1) : sortParam;
    list.sort((a, b) => {
      const cmp = String(a[field]).localeCompare(String(b[field]));
      return desc ? -cmp : cmp;
    });
  }

  res.json(list);
});

// POST /transfers
app.post("/transfers", authenticate, (req, res) => {
  const db       = readDb();
  const transfer = { ...req.body, id: Date.now().toString() };
  if (!Array.isArray(db.transfers)) db.transfers = [];
  db.transfers.push(transfer);
  writeDb(db);
  res.status(201).json(transfer);
});

// GET /account
app.get("/account", authenticate, (req, res) => {
  const db = readDb();
  res.json(db.account ?? {});
});

// PATCH /account
app.patch("/account", authenticate, (req, res) => {
  const db   = readDb();
  db.account = { ...db.account, ...req.body };
  writeDb(db);
  res.json(db.account);
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n  🚀 Onda Finance API  →  http://localhost:${PORT}`);
  console.log(`  Demo credentials   →  demo@onda.com / password123\n`);
});
