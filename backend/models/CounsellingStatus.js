import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// not run -> run -> published
const STATUS_KEY = 'counsellingStatus';

const CounsellingStatus = sequelize.define('CounsellingStatus', {
    key: {type: DataTypes.STRING, primaryKey: true},
    value: {type: DataTypes.STRING, allowNull: false},
});

export const getStatus = async (options = {}) => {
    const result = await CounsellingStatus.findByPk(STATUS_KEY, options);
    return result ? result.value : 'not run';
};

export const setStatus = async(value, options = {}) => {
    await CounsellingStatus.upsert({ key: STATUS_KEY, value}, options);
};

export default CounsellingStatus;