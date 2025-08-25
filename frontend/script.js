const API_KEY = "861ab62f0f3e40f39580a71e35dbcfca"; // Replace with your Spoonacular API key
const BACKEND_URL = "http://localhost:5000";  // Adjust if your backend is hosted elsewhere

// Fetch recipes using the complexSearch endpoint based on ingredients and filters
async function getRecipes() {
  const ingredients = document.getElementById("ingredients").value;
  const diet = document.getElementById("diet").value;
  const cuisine = document.getElementById("cuisine").value;

  if (!ingredients) {
    alert("Please enter ingredients!");
    return;
  }

  const url = `https://api.spoonacular.com/recipes/complexSearch?includeIngredients=${ingredients}&diet=${diet}&cuisine=${cuisine}&number=5&apiKey=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    displayRecipes(data.results);
  } catch (error) {
    console.error("Error fetching recipes:", error);
  }
}

// Display recipe cards in the search results
function displayRecipes(recipes) {
  const recipeContainer = document.getElementById("recipe-results");
  recipeContainer.innerHTML = "";

  if (!recipes || recipes.length === 0) {
    recipeContainer.innerHTML = "<p>No recipes found. Try different ingredients.</p>";
    return;
  }

  recipes.forEach(recipe => {
    const youtubeSearchLink = `https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title + " recipe")}`;

    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
      <h3>${recipe.title}</h3>
      <img src="${recipe.image}" alt="${recipe.title}">
      <button onclick="window.open('${youtubeSearchLink}', '_blank')" style="display: flex; align-items: center; gap: 5px; padding: 5px 10px; border: none;background-color:black color: white; font-size: 16px; cursor: pointer; border-radius: 5px;">
  <img src="https://shorturl.at/BZugZ" alt="YouTube Logo" style="width: 20px; height: 20px;">
  Watch ${recipe.title} on YouTube
</button>

      <button class="details-btn" onclick="getRecipeDetails(${recipe.id})">View Details</button>
      <button class="save-btn" onclick="saveRecipe('${recipe.title}', '${recipe.image}')">Save</button>
    `;
    recipeContainer.appendChild(card);
  });
}

// Fetch full recipe details using the recipe id endpoint
async function getRecipeDetails(recipeId) {
  const url = `https://api.spoonacular.com/recipes/${recipeId}/information?includeNutrition=true&apiKey=${API_KEY}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    displayRecipeDetails(data);
  } catch (error) {
    console.error("Error fetching recipe details:", error);
  }
}

// Display full recipe details including ingredients, nutrition, and dietary info
function displayRecipeDetails(recipe) {
  const detailsContainer = document.getElementById("recipe-details");
  detailsContainer.innerHTML = "";

  const ingredientsList = recipe.extendedIngredients
    .map(ing => `<li>${ing.original}</li>`)
    .join("");

  const youtubeSearchLink = `https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title + " recipe")}`;

  const detailsCard = document.createElement("div");
  detailsCard.className = "details-card";
  detailsCard.innerHTML = `
    <h3>${recipe.title}</h3>
    <img src="${recipe.image}" alt="${recipe.title}">
    <p><strong>Ready in:</strong> ${recipe.readyInMinutes} minutes</p>
    <p><strong>Servings:</strong> ${recipe.servings}</p>
    <p><strong>Summary:</strong> ${recipe.summary}</p>
    <h4>Ingredients:</h4>
    <ul class="details-list">${ingredientsList}</ul>
    <h4>Diet & Allergen Information:</h4>
    <p>
      Vegetarian: ${recipe.vegetarian ? "Yes" : "No"}<br>
      Vegan: ${recipe.vegan ? "Yes" : "No"}<br>
      Gluten Free: ${recipe.glutenFree ? "Yes" : "No"}<br>
      Dairy Free: ${recipe.dairyFree ? "Yes" : "No"}
    </p>
    <button onclick="window.open('${youtubeSearchLink}', '_blank')" class="youtube-btn">
  <img src="https://shorturl.at/BZugZ" alt="YouTube Logo">
  Watch ${recipe.title} on YouTube
</button>

  `;

  // ✅ Handle undefined nutrient.title
  if (recipe.nutrition && recipe.nutrition.nutrients) {
    const nutrients = recipe.nutrition.nutrients
      .map(nutrient => {
        const nutrientName = nutrient.title || nutrient.name || "Unknown";
        return `<li>${nutrientName}: ${nutrient.amount} ${nutrient.unit}</li>`;
      })
      .join("");

    detailsCard.innerHTML += `
      <h4>Nutrition Information (per serving):</h4>
      <ul class="details-list">${nutrients}</ul>
    `;
  }

  detailsContainer.appendChild(detailsCard);
}

// Save a recipe to the backend database
async function saveRecipe(title, image) {
  try {
    const response = await fetch(`${BACKEND_URL}/recipes/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, image })
    });
    const data = await response.json();
    alert(data.message || "Recipe saved!");
    loadSavedRecipes();
  } catch (error) {
    console.error("Error saving recipe:", error);
  }
}

// Load saved recipes from the backend
async function loadSavedRecipes() {
  try {
    const response = await fetch(`${BACKEND_URL}/recipes`);
    const recipes = await response.json();
    const savedContainer = document.getElementById("saved-recipes");
    savedContainer.innerHTML = "";

    recipes.forEach(recipe => {
      const youtubeSearchLink = `https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title + " recipe")}`;

      const card = document.createElement("div");
      card.className = "recipe-card";
      card.innerHTML = `
        <h3>${recipe.title}</h3>
        <img src="${recipe.image}" alt="${recipe.title}">
        <button onclick="window.open('${youtubeSearchLink}', '_blank')" class="youtube-btn">
  <img src="https://shorturl.at/BZugZ" alt="YouTube Logo">
  Watch ${recipe.title} on YouTube
</button>

      `;
      savedContainer.appendChild(card);
    });
  } catch (error) {
    console.error("Error loading saved recipes:", error);
  }
}

// Load saved recipes on page load
loadSavedRecipes();
