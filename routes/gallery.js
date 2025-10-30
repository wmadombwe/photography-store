const express = require('express');
const { GalleryItem } = require('../models');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const items = await GalleryItem.findAll({ order: [['createdAt', 'DESC']] });
    res.json(items);
  } catch (e) { next(e); }
});

module.exports = router;
