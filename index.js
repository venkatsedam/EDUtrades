const express = require('express');
const app = express();
const path = require('path');
const port = 5000;
const mysql = require('mysql2');
const multer = require('multer');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});
const upload = multer({ storage });

// MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Venkat@123',
  database: 'mini_amazon'
});
connection.connect(err => {
  if (err) console.error('DB error:', err);
  else console.log('Connected to DB');
});

// Routes
app.post('/signup', (req, res) => {
  const { email, fullName, username, password } = req.body;
  if (!email || !fullName || !username || !password) return res.status(400).send('All fields required.');
  const query = 'INSERT INTO signup (email, full_name, username, password) VALUES (?, ?, ?, ?)';
  connection.query(query, [email, fullName, username, password], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.status(200).send('Signup successful!');
  });
});

app.post('/check', (req, res) => {
  const { username, password } = req.body;
  const query = 'SELECT * FROM signup WHERE username = ? AND password = ?';
  connection.query(query, [username, password], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    if (results.length > 0) res.status(200).send('Login successful');
    else res.status(401).send('Invalid username or password');
  });
});

app.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  const query = 'SELECT * FROM signup WHERE email = ?';
  connection.query(query, [email], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    if (results.length > 0) res.status(200).send('Password reset link sent to your email.');
    else res.status(404).send('Email not found.');
  });
});

app.post('/add-project', upload.single('image'), (req, res) => {
  const { username, title, description, price } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  const query = 'INSERT INTO projects (username, title, description, price, image_url) VALUES (?, ?, ?, ?, ?)';
  connection.query(query, [username, title, description, price, image_url], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.status(200).send('Project added successfully!');
  });
});

app.get('/get-projects', (req, res) => {
  connection.query('SELECT * FROM projects ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.json(results);
  });
});

app.post('/add-to-cart', (req, res) => {
  const { username, projectId } = req.body;
  const query = 'INSERT INTO cart (username, project_id) VALUES (?, ?)';
  connection.query(query, [username, projectId], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.status(200).send('Added to cart');
  });
});
app.post('/delete-project', (req, res) => {
  const { username, projectId } = req.body;
  if (!username || !projectId) {
    return res.status(400).send('Username and project ID are required.');
  }
  // Verify the project belongs to the user
  const checkQuery = 'SELECT * FROM projects WHERE id = ? AND username = ?';
  connection.query(checkQuery, [projectId, username], (err, results) => {
    if (err) {
      return res.status(500).send('Error: ' + err.message);
    }
    if (results.length === 0) {
      return res.status(403).send('Unauthorized: You can only delete your own projects.');
    }
    // Delete the project
    const deleteQuery = 'DELETE FROM projects WHERE id = ?';
    connection.query(deleteQuery, [projectId], (err, results) => {
      if (err) {
        return res.status(500).send('Error: ' + err.message);
      }
      res.status(200).send('Project deleted successfully!');
    });
  });
});

app.get('/cart', (req, res) => {
  const { username } = req.query;
  const query = `
    SELECT p.* FROM cart c
    JOIN projects p ON c.project_id = p.id
    WHERE c.username = ?
  `;
  connection.query(query, [username], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.json(results);
  });
});

app.post('/remove-from-cart', (req, res) => {
  const { username, projectId } = req.body;
  const query = 'DELETE FROM cart WHERE username = ? AND project_id = ?';
  connection.query(query, [username, projectId], (err, results) => {
    if (err) return res.status(500).send('Error: ' + err.message);
    res.status(200).send('Removed from cart');
  });
});

// Serve HTML pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'public', 'signup.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/forgot-password', (req, res) => res.sendFile(path.join(__dirname, 'public', 'forgot.html')));

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
