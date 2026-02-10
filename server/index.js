const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = 3001;
const WIKI_ROOT = path.resolve(__dirname, '../wiki-data');
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // We will set the destination dynamically in the route handler if needed,
    // but for now, let's use a temporary folder or handle it directly.
    // Actually, multer is better at handling direct streams or temp files.
    // Let's use memory storage or handle the move manually.
    // For simplicity with user defined paths, let's just use /tmp or let multer handle it and we move it.
    cb(null, '/tmp');
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
// Using memory storage to easily write to final destination using fs-extra
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(bodyParser.json());

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  if (username !== ADMIN_USERNAME) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (!ADMIN_PASSWORD_HASH) {
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const isValidPassword = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);

  if (!isValidPassword) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '24h' });

  res.json({ token, username });
});

// Helper to check if path is safe
const isSafePath = (targetPath) => {
  // Prevent absolute paths which would ignore the root
  if (path.isAbsolute(targetPath)) return false;

  // Resolve the path relative to WIKI_ROOT
  const resolved = path.resolve(WIKI_ROOT, targetPath);

  // Ensure the resolved path is still inside WIKI_ROOT
  return resolved.startsWith(WIKI_ROOT);
};

// Get file tree
app.get('/api/tree', authenticateToken, async (req, res) => {
  try {
    const getTree = async (dir) => {
      const stats = await fs.stat(dir);
      if (!stats.isDirectory()) {
        return {
          name: path.basename(dir),
          path: path.relative(WIKI_ROOT, dir),
          type: 'file',
        };
      }

      const files = await fs.readdir(dir);
      // Filter out hidden files like .DS_Store
      const visibleFiles = files.filter((f) => !f.startsWith('.'));

      const children = await Promise.all(visibleFiles.map((file) => getTree(path.join(dir, file))));

      // Sort: directories first, then files
      children.sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name);
        return a.type === 'directory' ? -1 : 1;
      });

      return {
        name: path.basename(dir),
        path: path.relative(WIKI_ROOT, dir),
        type: 'directory',
        children,
      };
    };
    const tree = await getTree(WIKI_ROOT);
    res.json(tree);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Read file
app.get('/api/file', authenticateToken, async (req, res) => {
  const filePath = req.query.path;
  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    if (await fs.pathExists(fullPath)) {
      const content = await fs.readFile(fullPath, 'utf-8');
      res.json({ content });
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Write file
app.post('/api/file', authenticateToken, async (req, res) => {
  const { path: filePath, content } = req.body;
  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    await fs.outputFile(fullPath, content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create file/directory
app.post('/api/create', authenticateToken, async (req, res) => {
  const { path: filePath, type } = req.body; // type: 'file' or 'directory'
  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    if (type === 'directory') {
      await fs.ensureDir(fullPath);
    } else {
      await fs.ensureFile(fullPath);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete
app.post('/api/delete', authenticateToken, async (req, res) => {
  const { path: filePath } = req.body;
  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    await fs.remove(fullPath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Rename
app.post('/api/rename', authenticateToken, async (req, res) => {
  const { oldPath, newPath } = req.body;
  if (!oldPath || !isSafePath(oldPath) || !newPath || !isSafePath(newPath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullOldPath = path.join(WIKI_ROOT, oldPath);
    const fullNewPath = path.join(WIKI_ROOT, newPath);
    await fs.rename(fullOldPath, fullNewPath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload file
app.post('/api/upload', authenticateToken, upload.single('file'), async (req, res) => {
  const targetPath = req.body.path || '';
  if (!isSafePath(targetPath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    // Construct final file path. If targetPath is a directory, append filename.
    // If targetPath is empty, it means root.
    let fullPath = path.join(WIKI_ROOT, targetPath);

    // Check if targetPath exists and is a directory
    const stats = await fs.stat(fullPath).catch(() => null);

    if (stats && stats.isDirectory()) {
      fullPath = path.join(fullPath, req.file.originalname);
    } else if (!stats && targetPath === '') {
      // Root directory
      fullPath = path.join(WIKI_ROOT, req.file.originalname);
    }

    // Ensure it's still safe after appending filename
    // Re-check safety relative to WIKI_ROOT
    if (!fullPath.startsWith(WIKI_ROOT)) {
      return res.status(400).json({ error: 'Invalid resulting path' });
    }

    await fs.outputFile(fullPath, req.file.buffer);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Download file
app.get('/api/download', async (req, res) => {
  const filePath = req.query.path;
  const token = req.query.token;

  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  jwt.verify(token, JWT_SECRET, (err) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
  });

  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    if (await fs.pathExists(fullPath)) {
      res.download(fullPath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
