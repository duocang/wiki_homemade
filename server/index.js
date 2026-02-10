const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 3001;
const WIKI_ROOT = path.resolve(__dirname, '../wiki-data');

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
app.get('/api/tree', async (req, res) => {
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
app.get('/api/file', async (req, res) => {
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
app.post('/api/file', async (req, res) => {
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
app.post('/api/create', async (req, res) => {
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
app.post('/api/delete', async (req, res) => {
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
app.post('/api/rename', async (req, res) => {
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
app.post('/api/upload', upload.single('file'), async (req, res) => {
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
  if (!filePath || !isSafePath(filePath)) {
    return res.status(400).json({ error: 'Invalid path' });
  }
  try {
    const fullPath = path.join(WIKI_ROOT, filePath);
    if (await fs.pathExists(fullPath)) {
      res.download(fullPath); // Express handles Content-Disposition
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
