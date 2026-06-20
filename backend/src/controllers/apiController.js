import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const SCORES_FILE = path.join(DATA_DIR, 'scores.json');

// Mock curated words list
const SUGGESTED_WORDS = [
  'LETTERDOTS',
  'PLAYGROUND',
  'CREATIVE',
  'INTERACTIVE',
  'PARTICLES',
  'TYPOGRAPHY',
  'NEXTJS',
  'EXPRESS',
  'ANTIGRAVITY',
  'JAVASCRIPT',
  'DEVELOPER',
  'WEB DESIGN'
];

// Helper to ensure scores file exists and read scores
async function readScoresFromFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const data = await fs.readFile(SCORES_FILE, 'utf8');
      return JSON.parse(data);
    } catch (readErr) {
      // File does not exist, initialize empty array
      await fs.writeFile(SCORES_FILE, JSON.stringify([], null, 2));
      return [];
    }
  } catch (err) {
    console.error('Error handling scores directory:', err);
    return [];
  }
}

// Helper to write scores
async function writeScoresToFile(scores) {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SCORES_FILE, JSON.stringify(scores, null, 2));
    return true;
  } catch (err) {
    console.error('Error writing scores file:', err);
    return false;
  }
}

export const getHealth = (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
};

export const getWords = (req, res) => {
  // Return random 5 words
  const shuffled = [...SUGGESTED_WORDS].sort(() => 0.5 - Math.random());
  res.json({
    words: shuffled.slice(0, 5)
  });
};

export const getScores = async (req, res) => {
  try {
    const scores = await readScoresFromFile();
    // Return scores sorted descending by points
    const sorted = scores.sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve scores' });
  }
};

export const addScore = async (req, res) => {
  const { username, score, wordCount } = req.body;

  if (!username || typeof score !== 'number') {
    return res.status(400).json({ error: 'Invalid input data: username and score (number) are required.' });
  }

  try {
    const scores = await readScoresFromFile();
    const newEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      username,
      score,
      wordCount: wordCount || 0,
      date: new Date().toISOString()
    };

    scores.push(newEntry);
    const success = await writeScoresToFile(scores);

    if (success) {
      res.status(201).json({ message: 'Score saved successfully!', data: newEntry });
    } else {
      res.status(500).json({ error: 'Failed to save score on server filesystem.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error processing score entry.' });
  }
};
