const express = require('express');
const { Order } = require('../models');
const { authenticate, authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorizeRole('admin'), async (_req, res, next) => {
  try { const rows = await Order.findAll({ include: { all: true } }); res.json(rows); } catch (e) { next(e); }
});
router.get('/:id', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: { all: true } });
    if (!order) return res.status(404).json({ message: 'Not found' });
    res.json(order);
  } catch (e) { next(e); }
});

module.exports = router;
