import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Candidate from "./Candidate.js";
import Branch from "./Branch.js";

const Allotment = sequelize.define('Allotment', {
    decision: {type: DataTypes.STRING, allowNull: false, defaultValue:'Offered'},
    roundNo: {type: DataTypes.INTEGER, allowNull: false, defaultValue: 1},
    candidateId: { type: DataTypes.INTEGER, allowNull: false, unique: true},
    branchId: { type: DataTypes.INTEGER, allowNull: false},
    choiceNo: { type: DataTypes.INTEGER, allowNull: false},
    seatType: { type: DataTypes.STRING, allowNull: false},
});

Candidate.hasOne(Allotment, { foreignKey: 'candidateId', onDelete: 'CASCADE' });
Allotment.belongsTo(Candidate, { foreignKey: 'candidateId' });
Branch.hasMany(Allotment, { foreignKey: 'branchId', onDelete: 'RESTRICT' });
Allotment.belongsTo(Branch, { foreignKey: 'branchId' });

export default Allotment;