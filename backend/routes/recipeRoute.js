const express = require("express");
const Recipe = require("../models/recipe");

const router = express.Router();

// Get all saved recipes
router.get("/", async (req, res) => {
  try {
    const recipes = await Recipe.find();
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ error: "Error fetching recipes" });
  }
});

// Save a recipe
router.post("/save", async (req, res) => {
  try {
    const { title, image } = req.body;
    const newRecipe = new Recipe({ title, image });
    await newRecipe.save();
    res.status(201).json({ message: "Recipe saved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save recipe" });
  }
});

module.exports = router;
