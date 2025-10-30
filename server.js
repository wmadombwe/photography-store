require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const logger = require('./logger');
const rateLimit = require('express-rate-limit');


const { sequelize } = require('./models');

const app = express();
app.use(helmet());
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(rateLimit({ windowMs: +process.env.RATE_LIMIT_WINDOW_MS || 60000, max: +process.env.RATE_LIMIT_MAX || 100 }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(morgan('combined', {stream: { write: msg => logger.info(msg.trim()) }}));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/v1/auth',     require('./routes/auth'));
app.use('/api/v1/users',    require('./routes/users'));
app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/gallery',  require('./routes/gallery'));
app.use('/api/v1/orders',   require('./routes/orders'));

app.use((_req, res) => res.status(404).json({ message: 'Not found' }));

const PORT = process.env.PORT || 3000;
sequelize.sync().then(() => {
  app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
});