
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const createToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

export const register = async (req, res) => {
    if (
        typeof req.body?.email !== 'string' ||
        typeof req.body?.password !== 'string' ||
        Buffer.byteLength(req.body.password) > 72 ||
        req.body.email.length > 254
    ) {
        return res.status(400).json({ message: 'Enter a valid email and password (up to 72 bytes).' });
    }
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const existing = await User.findOne({
            where: { email }
        });

        if (existing) {
            return res.status(409).json({
                message: "User already exists!"
            });
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = await User.create({
            email,
            password: hashed
        });

        return res.status(201).json({
            token: createToken(user),
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Error registering user:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

export const login = async (req, res) => {
    if (typeof req.body?.email !== 'string' || typeof req.body?.password !== 'string') {
        return res.status(400).json({ message: 'Enter your email and password.' });
    }
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = createToken(user);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Error logging in user:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

export const me = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ["id", "email", "role"]
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.json(user);

    } catch (error) {
        console.error("Error fetching user:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};
