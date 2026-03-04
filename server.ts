import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("greenshelf.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    category TEXT NOT NULL,
    condition TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    donor_id INTEGER NOT NULL,
    status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (donor_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    requester_id INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books (id),
    FOREIGN KEY (requester_id) REFERENCES users (id)
  );
`);

// Seed dummy data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync("password123", 10);
  const user1 = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run("Alice Green", "alice@example.com", hashedPassword);
  const user2 = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run("Bob Reader", "bob@example.com", hashedPassword);

  db.prepare(`
    INSERT INTO books (title, author, category, condition, location, description, image_url, donor_id)
    VALUES 
    ('The Sustainable Home', 'Jane Doe', 'Non-Fiction', 'New', 'Seattle, WA', 'A guide to living zero waste.', 'https://picsum.photos/seed/book1/400/600', ?),
    ('Green Earth', 'John Smith', 'Science', 'Good', 'Portland, OR', 'Understanding our ecosystem.', 'https://picsum.photos/seed/book2/400/600', ?),
    ('Silent Spring', 'Rachel Carson', 'Science', 'Used', 'San Francisco, CA', 'The book that started the environmental movement.', 'https://picsum.photos/seed/book3/400/600', ?)
  `).run(user1.lastInsertRowid, user2.lastInsertRowid);
}

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "greenshelf-secret-key-123";

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: "Forbidden" });
    req.user = user;
    next();
  });
};

// --- API Routes ---

// Auth
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const info = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run(name, email, hashedPassword);
    const token = jwt.sign({ id: info.lastInsertRowid, email, name }, JWT_SECRET);
    res.json({ token, user: { id: info.lastInsertRowid, name, email } });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      res.status(400).json({ error: "Email already exists" });
    } else {
      res.status(500).json({ error: "Registration failed" });
    }
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Books
app.post("/api/books/donate", authenticateToken, (req: any, res) => {
  const { title, author, category, condition, location, description, image_url } = req.body;
  try {
    const info = db.prepare(`
      INSERT INTO books (title, author, category, condition, location, description, image_url, donor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, author, category, condition, location, description, image_url, req.user.id);
    res.json({ id: info.lastInsertRowid, message: "Book donated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to donate book" });
  }
});

app.get("/api/books/search", (req, res) => {
  const { query, category, location } = req.query;
  let sql = "SELECT books.*, users.name as donor_name FROM books JOIN users ON books.donor_id = users.id WHERE status = 'available'";
  const params: any[] = [];

  if (query) {
    sql += " AND (title LIKE ? OR author LIKE ?)";
    params.push(`%${query}%`, `%${query}%`);
  }
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  if (location) {
    sql += " AND location LIKE ?";
    params.push(`%${location}%`);
  }

  const books = db.prepare(sql).all(...params);
  res.json(books);
});

app.post("/api/books/request/:id", authenticateToken, (req: any, res) => {
  const bookId = req.params.id;
  try {
    // Check if already requested
    const existing = db.prepare("SELECT * FROM requests WHERE book_id = ? AND requester_id = ?").get(bookId, req.user.id);
    if (existing) return res.status(400).json({ error: "Already requested this book" });

    db.prepare("INSERT INTO requests (book_id, requester_id) VALUES (?, ?)").run(bookId, req.user.id);
    res.json({ message: "Request sent successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to request book" });
  }
});

app.get("/api/profile", authenticateToken, (req: any, res) => {
  const user = db.prepare("SELECT id, name, email, created_at FROM users WHERE id = ?").get(req.user.id);
  const donations = db.prepare("SELECT * FROM books WHERE donor_id = ?").all(req.user.id);
  const requests = db.prepare(`
    SELECT books.*, requests.status as request_status, requests.created_at as requested_at 
    FROM requests 
    JOIN books ON requests.book_id = books.id 
    WHERE requests.requester_id = ?
  `).all(req.user.id);
  
  res.json({ user, donations, requests });
});

app.get("/api/stats", (req, res) => {
  const totalBooks = db.prepare("SELECT COUNT(*) as count FROM books").get() as any;
  const totalDonations = db.prepare("SELECT COUNT(*) as count FROM books WHERE status = 'available'").get() as any;
  const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
  res.json({ totalBooks: totalBooks.count, totalDonations: totalDonations.count, totalUsers: totalUsers.count });
});

// --- Vite Integration ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GreenShelf server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
