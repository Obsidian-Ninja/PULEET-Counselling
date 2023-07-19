import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Branch = sequelize.define('Branch', {
    institute: {type: DataTypes.STRING, allowNull: false},
    name: {type: DataTypes.STRING, allowNull: false},
    seats: {type: DataTypes.INTEGER, allowNull: false, defaultValue: 0},
});

export default Branch;