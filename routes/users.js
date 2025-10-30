const express = require('express');
const { User } = require('../models');
const { authenticate, authorizeRole, authorizeSelfOrAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorizeRole('admin'), async (_req, res, next) => {
  try { const rows = await User.findAll({ attributes: ['id','email','role','createdAt'] }); res.json(rows); } catch (e) { next(e); }
});
router.get('/:id', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try {
    const u = await User.findByPk(req.params.id, { attributes: ['id','email','role','createdAt'] });
    if (!u) return res.status(404).json({ message: 'Not found' });
    res.json(u);
  } catch (e) { next(e); }
});
router.put('/:id', authenticate, authorizeSelfOrAdmin(), async (req, res, next) => {
  try {
    const u = await User.findByPk(req.params.id);
    if (!u) return res.status(404).json({ message: 'Not found' });
    const { email, role, password } = req.body || {};
    if (email) u.email = email;
    if (role && req.user.role === 'admin') u.role = role;
    if (password) {
      const bcrypt = require('bcrypt');
      const rounds = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
      u.passwordHash = await bcrypt.hash(password, rounds);
    }
    await u.save();
    res.json({ id: u.id, email: u.email, role: u.role });
  } catch (e) { next(e); }
});
router.delete('/:id', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try {
    const u = await User.findByPk(req.params.id);
    if (!u) return res.status(404).json({ message: 'Not found' });
    await u.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
});
module.exports = router;
