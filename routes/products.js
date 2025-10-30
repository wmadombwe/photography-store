const express = require('express');
const { Op } = require('sequelize');
const { Product, Review } = require('../models');
const { authenticate, authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { q, page = 1, pageSize = 10 } = req.query;
    const where = q ? { [Op.or]: [{ name: { [Op.like]: `%${q}%` } }, { brand: { [Op.like]: `%${q}%` } }] } : {};
    const offset = (Number(page) - 1) * Number(pageSize);
    const { rows, count } = await Product.findAndCountAll({ where, limit: +pageSize, offset, order: [['createdAt', 'DESC']] });
    res.json({ data: rows, pagination: { page: +page, pageSize: +pageSize, total: count } });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    res.json(p);
  } catch (e) { next(e); }
});

router.post('/', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try { const p = await Product.create(req.body); res.status(201).json(p); } catch (e) { next(e); }
});
router.put('/:id', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    await p.update(req.body);
    res.json(p);
  } catch (e) { next(e); }
});
router.delete('/:id', authenticate, authorizeRole('admin'), async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    await p.destroy();
    res.status(204).send();
  } catch (e) { next(e); }
});

// Reviews — Future endpoints
router.get('/:productId/reviews', async (req, res, next) => {
  try {
    const rows = await Review.findAll({ where: { productId: req.params.productId }, order: [['createdAt', 'DESC']] });
    res.json(rows);
  } catch (e) { next(e); }
});
router.post('/:productId/reviews', authenticate, async (req, res, next) => {
  try {
    const { rating, comment } = req.body || {};
    if (!rating) return res.status(400).json({ message: 'rating required (1-5)' });
    const r = await Review.create({ rating: Number(rating), comment, productId: req.params.productId, userId: req.user.sub });
    res.status(201).json(r);
  } catch (e) { next(e); }
});

module.exports = router;
