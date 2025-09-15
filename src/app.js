require('dotenv').config();
const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const session = require('express-session');
const pool = require('../config/database');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: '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',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

app.use('/api/chat', require('./routes/chat'));

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Chatbot Web</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
      <style>
        body { background-color: #f8f9fa; }
        .hero { padding: 100px 0; text-align: center; }
      </style>
    </head>
    <body>
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">
          <a class="navbar-brand" href="#">Chatbot Web</a>
          <div class="navbar-nav ms-auto">
            <a class="nav-link" href="/login">Login</a>
            <a class="nav-link" href="/signup">Signup</a>
          </div>
        </div>
      </nav>
      <div class="hero">
        <div class="container">
          <h1 class="display-4">Welcome to Chatbot Web Project</h1>
          <p class="lead">This is a simple web page served by Node.js and Express.</p>
          <a href="/login" class="btn btn-primary btn-lg">Login</a>
          <a href="/signup" class="btn btn-secondary btn-lg">Signup</a>
        </div>
      </div>
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    </body>
    </html>
  `);
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'signup.html'));
});


function isAuthenticated(req, res, next) {
  if (req.session.userId) {
    next();
  } else {
    res.redirect('/login');
  }
}


app.get('/chat', isAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'chat.html'));
});


app.post('/signup', async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (!name || !email || !password || !confirmPassword) {
    return res.send('All fields are required.');
  }
  if (password !== confirmPassword) {
    return res.send('Passwords do not match.');
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length > 0) {
      return res.send('Email already registered.');
    }
    await pool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
    res.send('Signup successful. <a href="/login">Login here</a>.');
  } catch (err) {
    console.error(err);
    res.send('Error during signup.');
  }
});


app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.send('Email and password are required.');
  }
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.send('Invalid email or password.');
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.send('Invalid email or password.');
    }
    req.session.userId = user.id;
    res.redirect('/chat');
  } catch (err) {
    console.error(err);
    res.send('Error during login.');
  }
});


app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
