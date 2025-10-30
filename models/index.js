const { Sequelize, DataTypes } = require('sequelize');

const dialect = process.env.DB_DIALECT || 'sqlite';
let sequelize;
if (dialect === 'sqlite') {
  sequelize = new Sequelize({ dialect: 'sqlite', storage: 'bis311.sqlite', logging: false });
} else {
  sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST, port: process.env.DB_PORT, dialect, logging: false
  });
}

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('user','admin'), allowNull: false, defaultValue: 'user' }
}, { tableName: 'users', timestamps: true });

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  brand: { type: DataTypes.STRING },
  price: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0 } },
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  description: { type: DataTypes.TEXT }
}, { tableName: 'products', timestamps: true });

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  status: { type: DataTypes.ENUM('pending','paid','shipped','cancelled'), defaultValue: 'pending' },
  total: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 }
}, { tableName: 'orders', timestamps: true });

const Review = sequelize.define('Review', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min:1, max:5 } },
  comment: { type: DataTypes.TEXT }
}, { tableName: 'reviews', timestamps: true });

const GalleryItem = sequelize.define('GalleryItem', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  category: { type: DataTypes.STRING }
}, { tableName: 'gallery_items', timestamps: true });

User.hasMany(Order,  { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Review,   { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(Review,   { foreignKey: 'productId' });
Review.belongsTo(Product, { foreignKey: 'productId' });

module.exports = { sequelize, User, Product, Order, Review, GalleryItem };
