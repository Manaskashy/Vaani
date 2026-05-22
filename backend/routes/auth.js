const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const USERS_FILE = path.join(__dirname, '../users.json');

// Helper to hash password
function hashPassword(password, salt) {
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

// Helper to read users
function readUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      // Initialize with default demo user
      const demoSalt = crypto.randomBytes(16).toString('hex');
      const demoUser = {
        id: 'user_demo_123',
        name: 'Vaani Demo User',
        email: 'demo@vaani.ai',
        salt: demoSalt,
        passwordHash: hashPassword('password123', demoSalt),
        tokens: []
      };
      fs.writeFileSync(USERS_FILE, JSON.stringify([demoUser], null, 2));
      return [demoUser];
    }
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('Failed to read users database:', error);
    return [];
  }
}

// Helper to write users
function writeUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Failed to write users database:', error);
  }
}

// POST /auth/register
router.post('/register', (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const trimmedEmail = email.toLowerCase().trim();

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const users = readUsers();

    // Check if email already exists
    const exists = users.find(u => u.email === trimmedEmail);
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const token = crypto.randomBytes(32).toString('hex');

    const newUser = {
      id: 'user_' + crypto.randomBytes(8).toString('hex'),
      name: name.trim(),
      email: trimmedEmail,
      salt,
      passwordHash,
      tokens: [token]
    };

    users.push(newUser);
    writeUsers(users);

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      }
    });

  } catch (error) {
    console.error('[Auth Register Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration.'
    });
  }
});

// POST /auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const trimmedEmail = email.toLowerCase().trim();
    const users = readUsers();

    const user = users.find(u => u.email === trimmedEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const inputHash = hashPassword(password, user.salt);
    if (inputHash !== user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Generate new token
    const token = crypto.randomBytes(32).toString('hex');
    
    // Limit stored tokens to last 5 sessions to avoid bloating
    if (!user.tokens) user.tokens = [];
    user.tokens.push(token);
    if (user.tokens.length > 5) {
      user.tokens.shift();
    }

    writeUsers(users);

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('[Auth Login Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login.'
    });
  }
});

// GET /auth/me
router.get('/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No authorization token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    const users = readUsers();

    const user = users.find(u => u.tokens && u.tokens.includes(token));
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session has expired or is invalid. Please log in again.'
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('[Auth Me Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error verifying authentication.'
    });
  }
});

module.exports = router;
