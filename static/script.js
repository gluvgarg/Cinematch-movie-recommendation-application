
const movieInput = document.getElementById("movieInput");
const movieSuggestions = document.getElementById("movieSuggestions");
const recommendBtn = document.getElementById("recommendBtn");
const statusText = document.getElementById("status");
const resultTitle = document.getElementById("resultTitle");
const resultCount = document.getElementById("resultCount");
const recommendationContainer = document.getElementById("recommendationContainer");

// Load all movie titles from Flask
async function loadMovies() {
    try {
        const response = await fetch("/movies");

        if (!response.ok) {
            throw new Error("Could not load movies");
        }

        const data = await response.json();

        movieSuggestions.innerHTML = data.movies
            .map(title => `<option value="${escapeHTML(title)}"></option>`)
            .join("");

        statusText.textContent =
            `${data.movies.length.toLocaleString()} movies available to explore`;

    } catch (error) {
        statusText.textContent = "Unable to load movie collection.";
        console.error(error);
    }
}

// Escape text before placing it in HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Display recommendation cards
function displayMovies(movieNames) {
    recommendationContainer.innerHTML = "";

    movieNames.forEach((movie, index) => {
        const card = document.createElement("article");
        card.className = "movie-card";

        const artwork = document.createElement("div");
        artwork.className = "movie-art";
        artwork.textContent = String(index + 1).padStart(2, "0");

        const info = document.createElement("div");
        info.className = "movie-info";

        const heading = document.createElement("h3");
        heading.textContent = movie;

        const label = document.createElement("p");
        label.textContent = "SIMILARITY MATCH";

        info.appendChild(heading);
        info.appendChild(label);

        card.appendChild(artwork);
        card.appendChild(info);

        recommendationContainer.appendChild(card);
    });
}

// Get recommendations from Flask
async function getRecommendations() {
    const movie = movieInput.value.trim();

    if (!movie) {
        statusText.textContent = "Please enter a movie title.";
        return;
    }

    recommendBtn.disabled = true;
    recommendBtn.textContent = "Finding...";

    statusText.textContent = "Finding movies similar to your selection...";

    try {
        const response = await fetch(
            `/recommend/${encodeURIComponent(movie)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Movie not found");
        }

        resultTitle.textContent =
            `Because you watched ${data.searched_movie}`;

        resultCount.textContent =
            `${data.recommendations.length} PICKS`;

        displayMovies(data.recommendations);

        statusText.textContent = "Your recommendations are ready!";

    } catch (error) {
        statusText.textContent = error.message;

        recommendationContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">!</div>
                <h3>Movie not found</h3>
                <p>Please select a movie from the suggestions.</p>
            </div>
        `;

        console.error(error);

    } finally {
        recommendBtn.disabled = false;
        recommendBtn.innerHTML = 'Discover <span>→</span>';
    }
}

recommendBtn.addEventListener("click", getRecommendations);

movieInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        getRecommendations();
    }
});

// Initialize the website
loadMovies();
