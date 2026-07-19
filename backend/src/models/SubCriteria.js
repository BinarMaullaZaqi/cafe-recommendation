import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';
import Criteria from './Criteria.js';

const SubCriteria = sequelize.define('SubCriteria', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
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
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  value: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'sub_criteria',
});

export default SubCriteria;
