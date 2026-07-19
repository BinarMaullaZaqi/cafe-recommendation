import sequelize from '../config/db.js';
import User from './User.js';
import Cafe from './Cafe.js';
import Criteria from './Criteria.js';
import SubCriteria from './SubCriteria.js';
import AlternativeValue from './AlternativeValue.js';

// Setup Relations
Criteria.hasMany(SubCriteria, { foreignKey: 'criteria_id', as: 'subCriteria', onDelete: 'CASCADE' });
SubCriteria.belongsTo(Criteria, { foreignKey: 'criteria_id', as: 'criterion' });

Cafe.hasMany(AlternativeValue, { foreignKey: 'cafe_id', as: 'alternativeValues', onDelete: 'CASCADE' });
AlternativeValue.belongsTo(Cafe, { foreignKey: 'cafe_id', as: 'cafe' });

Criteria.hasMany(AlternativeValue, { foreignKey: 'criteria_id', as: 'alternativeValues', onDelete: 'CASCADE' });
AlternativeValue.belongsTo(Criteria, { foreignKey: 'criteria_id', as: 'criterion' });

export {
  sequelize,
  User,
  Cafe,
  Criteria,
  SubCriteria,
  AlternativeValue
};
