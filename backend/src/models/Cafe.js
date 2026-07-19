import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Cafe = sequelize.define('Cafe', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  location: {
    type: DataTypes.ENUM('Brebes', 'Tegal'),
    allowNull: false,
  },
  price_range: {
    type: DataTypes.INTEGER,
    allowNull: true, // Diubah ke true agar tidak memicu notNullViolation
    validate: {
      min: 0, 
    }
  },
  price_category: {
    type: DataTypes.ENUM('murah', 'sedang', 'mahal'), //  Typo 'mur5ah' sudah diperbaiki menjadi 'murah'
    allowNull: true, // Diubah ke true agar sinkron dengan pelonggaran database
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  image_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  contact: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  facilities: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('facilities');
      if (!rawValue) return [];
      try {
        // Fallback in case it was stored as JSON array
        if (rawValue.startsWith('[')) {
          return JSON.parse(rawValue);
        }
      } catch (e) {}
      return rawValue.split(',').map(f => f.trim()).filter(Boolean);
    },
    set(val) {
      if (Array.isArray(val)) {
        this.setDataValue('facilities', val.join(', '));
      } else {
        this.setDataValue('facilities', val || '');
      }
    }
  },
}, {
  tableName: 'cafes',
  timestamps: true, 
  underscored: true, 
});

export default Cafe;