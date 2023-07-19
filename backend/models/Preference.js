import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Candidate from "./Candidate.js";
import Branch from "./Branch.js";

const Preference = sequelize.define('Preferance', {
    priority: {type: DataTypes.INTEGER, allowNull: false},
    locked: {type: DataTypes.BOOLEAN, defaultValue: false},
},
{
    indexes: [
      { unique: true, fields: ['candidateId', 'branchId'] },
      { unique: true, fields: ['candidateId', 'priority'] },
    ],
});

Candidate.hasMany(Preference, { foreignKey: 'candidateId', onDelete: 'CASCADE' });
Preference.belongsTo(Candidate, { foreignKey: 'candidateId' });
Branch.hasMany(Preference, { foreignKey: 'branchId', onDelete: 'CASCADE' });
Preference.belongsTo(Branch, { foreignKey: 'branchId' });

export default Preference;