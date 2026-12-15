import "dotenv/config";
import express from "express";
import cors from "cors";
import sequelize from "./config/db.js";

// Importing routes and models
import "./models/User.js";
import "./models/Candidate.js";
import "./models/Branch.js";
import "./models/Preference.js";
import "./models/Allotment.js";
import "./models/CounsellingStatus.js";
import "./models/SeatMatrix.js";

import candidateRoutes from "./routes/candidateRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import branchRoutes from "./routes/branchRoutes.js";
import preferenceRoutes from "./routes/preferenceRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import seatMatrixRoutes from "./routes/seatMatrixRoutes.js";
import counsellingRoutes from "./routes/counsellingRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import InitializeAdmin from "./initializeAdmin.js";

const app = express();

const origins = (process.env.PORTAL_ORIGINS || 'http://localhost:5173,http://localhost:5174').split(',').map((s) => s.trim());
app.use(cors({ origin: origins }));
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    next();
});
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/candidate", candidateRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/seats", seatMatrixRoutes);
app.use("/api/counselling", counsellingRoutes);
app.use("/api/results", resultRoutes);

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const code = err.publicStatus || (err.status === 400 ? 400 : 500);
    res.status(code).json({message:err.publicStatus ? err.message : 'Request failed.'});
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Backend is running..."
    });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await sequelize.authenticate();
        console.log("PostgreSQL database connected successfully! 🎉");

        await sequelize.sync();

        await InitializeAdmin();
        app.listen(PORT, () => {
            console.log(`Server running on port number: ${PORT}`);
        });

    } catch (error) {
        console.log("Could not start server:", error);
        process.exit(1);
    }
};

if (!process.env.VERCEL) {
    start();
}

export default app;
