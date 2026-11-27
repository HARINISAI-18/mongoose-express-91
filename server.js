
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const port = process.env.PORT || 9500;
const mongoUri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME;

// Middleware
app.use(express.json());

// MongoDB Schema
const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    director: String,
    category: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        required: true
    }
});

// Model
const Movie = mongoose.model("Movie", movieSchema);

// CREATE Movie
app.post("/api/v1/movies", async (req, res) => {
    try {
        const newMovie = await Movie.create(req.body);

        res.status(201).json({
            message: "Movie created successfully",
            data: newMovie
        });
    } catch (err) {
        res.status(400).json({
            message: "Movie creation failed",
            error: err.message
        });
    }
});

// READ All Movies
app.get("/api/v1/movies", async (req, res) => {
    try {
        const { category } = req.query;
        const query = category ? { category } : {};

        const movies = await Movie.find(query);

        res.status(200).json({
            message: "Movies fetched successfully",
            data: movies
        });
    } catch (err) {
        res.status(500).json({
            message: "Movie fetching failed",
            error: err.message
        });
    }
});

// READ Movie by ID
app.get("/api/v1/movies/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const movie = await Movie.findById(id);

        if (!movie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.status(200).json({
            message: "Movie details fetched successfully",
            data: movie
        });
    } catch (err) {
        res.status(400).json({
            message: "Movie fetching failed",
            error: err.message
        });
    }
});

// UPDATE Movie by ID
app.put("/api/v1/movies/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const updatedMovie = await Movie.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.status(200).json({
            message: "Movie details updated successfully",
            data: updatedMovie
        });
    } catch (err) {
        res.status(400).json({
            message: "Movie update failed",
            error: err.message
        });
    }
});

// DELETE Movie by ID
app.delete("/api/v1/movies/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const deletedMovie = await Movie.findByIdAndDelete(id);

        if (!deletedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.status(200).json({
            message: "Movie deleted successfully",
            data: deletedMovie
        });
    } catch (err) {
        res.status(400).json({
            message: "Movie deletion failed",
            error: err.message
        });
    }
});

// Start Server after MongoDB connection
const startServer = async () => {
    try {
        if (!mongoUri || !dbName) {
            throw new Error("MONGO_URI or DB_NAME is missing in .env");
        }

        await mongoose.connect(mongoUri, {
            dbName: dbName
        });

        console.log("Connected to MongoDB successfully");

        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });

    } catch (err) {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    }
};

startServer();
