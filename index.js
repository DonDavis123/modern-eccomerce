import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import app from "./app.js"
import connectDB from "./config/db.js"
dotenv.config();
connectDB();





const PORT = process.env.PORT || 3000;

const startServer = async () => {
    

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT} - index.js:19`);
    });
};

startServer();