const jwt = require('jsonwebtoken');
const USERS = require('../config/users');

const login = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  const user = USERS.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'TaskDashboard@SecretKey2026',
    { expiresIn: '8h' }
  );

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        email: user.email
      }
    }
  });
};

const getMe = (req, res) => {
  res.json({ success: true, data: req.user });
};

module.exports = { login, getMe };
