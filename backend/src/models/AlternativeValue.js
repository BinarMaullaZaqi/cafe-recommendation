import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';
import Cafe from './Cafe.js';
import Criteria from './Criteria.js';

const AlternativeValue = sequelize.define('AlternativeValue', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  cafe_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Cafe,
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  criteria_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Criteria,
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  value: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
}, {
  tableName: 'alternative_values',
  indexes: [
    {
      unique: true,
      fields: ['cafe_id', 'criteria_id'],
    }
  ]
});

export default AlternativeValue;
