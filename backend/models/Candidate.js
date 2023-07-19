import sequelize from "../config/db.js";
import { DataTypes } from "sequelize";
import User from "./User.js";

const Candidate = sequelize.define('Candidate', {

    // personal details filled by the candidate
    applicationNo: {type: DataTypes.STRING, unique: true},
    fullName: {type: DataTypes.STRING, allowNull: false},
    fatherName: DataTypes.STRING,
    motherName: DataTypes.STRING,
    guardianName: DataTypes.STRING,
    dateOfBirth: DataTypes.DATEONLY,
    gender: DataTypes.ENUM('M', 'F', 'T'),
    category: DataTypes.STRING,
    nationality: DataTypes.STRING,
    correspondenceAddress: DataTypes.TEXT,
    permanentAddress: DataTypes.TEXT,
    mobile: DataTypes.STRING,
    diplomaInstitute: DataTypes.STRING,
    diplomaBoard: DataTypes.STRING,
    diplomaBranch: DataTypes.STRING,
    diplomaYear: DataTypes.INTEGER,
    diplomaPercent: DataTypes.DECIMAL(5, 2),
    lowerExam: DataTypes.STRING,
    lowerPercent: DataTypes.DECIMAL(5,2),
    submitted: {type: DataTypes.BOOLEAN, defaultValue: false, allowNull:false},

    // exam details, filled by the admin
    puleetRollNo: {type: DataTypes.STRING, unique: true},
    examRank: DataTypes.INTEGER,
    examMarks: DataTypes.DECIMAL(6, 2),
    verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    
});

User.hasOne(Candidate, { foreignKey: 'userId', onDelete: 'CASCADE' });
Candidate.belongsTo(User, { foreignKey: 'userId' });

export default Candidate;