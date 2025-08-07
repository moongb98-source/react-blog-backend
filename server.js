import express from 'express';
import cors from 'cors';
import { getDB } from './db.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Create table if not exists
const init = async () => {
  const db = await getDB();
  await db.exec(`
    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      cover TEXT
    )
  `);
};
init();

// GET all blogs
app.get('/blogs', async (req, res) => {
  const db = await getDB();
  const blogs = await db.all('SELECT * FROM blogs ORDER BY id DESC');
  res.json(blogs);
});

// GET one blog
app.get('/blogs/:id', async (req, res) => {
  const db = await getDB();
  const blog = await db.get('SELECT * FROM blogs WHERE id = ?', req.params.id);
  if (blog) res.json(blog);
  else res.status(404).json({ error: 'Not found' });
});

// POST blog
app.post('/blogs', async (req, res) => {
  const { content, cover } = req.body;
  const db = await getDB();
  const result = await db.run('INSERT INTO blogs (content, cover) VALUES (?, ?)', content, cover);
  res.json({ id: result.lastID });
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});