
import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Please log in."
        });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        return next();

    } catch (error) {
        console.error("Invalid or expired token:", error);

        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};

export const candidateOnly = (req, res, next) => {
    if (req.user?.role !== 'candidate') return res.status(403).json({ message: 'Candidates only.' });
    next();
};

export const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admins only."
        });
    }

    return next();
};
