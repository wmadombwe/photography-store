const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
const algo = process.env.JWT_ALGO || 'HS512';

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, role } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const hash = await bcrypt.hash(password, rounds);
    const user = await User.create({ email, passwordHash: hash, role: role === 'admin' ? 'admin' : 'user' });
    return res.status(201).json({ id: user.id, email: user.email, role: user.role, message: 'Registered successfully' });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { algorithm: algo, expiresIn: '2h' });
    return res.json({ token, token_type: 'Bearer', expires_in: 7200 });
  } catch (e) { next(e); }
});

module.exports = router;
