import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Branch from "./Branch.js";

const SeatMatrix = sequelize.define('SeatMatrix', {
    category: { type: DataTypes.STRING, allowNull: false },
    seats: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
},
{
    indexes: [
        { unique: true, fields: ['branchId', 'category'] },
    ],
});

Branch.hasMany(SeatMatrix, { foreignKey: 'branchId', onDelete: 'CASCADE' });
SeatMatrix.belongsTo(Branch, { foreignKey: 'branchId' });

export default SeatMatrix;