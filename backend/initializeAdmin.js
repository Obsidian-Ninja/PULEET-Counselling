import 'dotenv/config';
import sequelize from "./config/db.js";
import User from "./models/User.js";
import bcrypt from 'bcryptjs';

const InitializeAdmin = async () => {
    try {
        await sequelize.sync();
        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const existingAdmin = await User.findOne({ where: { email } });
        if(existingAdmin){
            console.log("Admin already exists.");
        } else {
            const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
            await User.create({email: email, password: hashed, role: 'admin'});
            console.log("Admin created! 🎉");
        }
    } catch (error) {
        console.log("Error creating the admin: ", error);
    }
};

export default InitializeAdmin;