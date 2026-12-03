// main.js

const API_KEY = "5PuWjWVnwpHUQPZK866vd7wQ2qeCeqg7";
const SEARCH_URL = "https://api.giphy.com/v1/gifs/search";
const TRENDING_URL = "https://api.giphy.com/v1/gifs/trending";

let offset = 0;
let currentMode = "trending";
let lastSearch = localStorage.getItem("lastSearch") || "cats";

//when the window loads, set up even listeners and show trending GIFs
window.onload = () => {
    document.getElementById("search").onclick = () => handleSearch(lastSearch = document.getElementById("searchterm").value);
    document.getElementById("view-favorites").onclick = showFavorites;
    document.getElementById("search-tab").onclick = () => handleSearch(lastSearch);
    document.getElementById("trending-tab").onclick = showTrending;
    document.getElementById("next").onclick = () => changePage(1);
    document.getElementById("prev").onclick = () => changePage(-1);

    document.getElementById("searchterm").value = lastSearch;
    showTrending();
};

//this will handle user search input and gather GIFs from giphy search endpoint
function handleSearch(term) {
    if (!term.trim()) return;
    currentMode = "search";
    localStorage.setItem("lastSearch", term);
    loadGifs(`${SEARCH_URL}?api_key=${API_KEY}&q=${encodeURIComponent(term)}&limit=${getLimit()}&offset=${offset}`);
}

//loads tending GIFs from the Giphy API
function showTrending() {
    currentMode = "trending";
    loadGifs(`${TRENDING_URL}?api_key=${API_KEY}&limit=${getLimit()}&offset=${offset}`);
}

//displays the users saved favorite GIFs from localStorage
function showFavorites() {
    currentMode = "favorites";
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    if (favorites.length === 0) return renderMessage("No favorites yet!");
    renderGifs(favorites);
}

//increases or decreases the offset and reloads the appropriate GIFs
function changePage(direction) {
    offset = Math.max(0, offset + direction * parseInt(getLimit()));
    if (currentMode === "search") handleSearch(lastSearch);
    else if (currentMode === "trending") showTrending();
}

function getLimit() {
    return document.getElementById("limit").value;
}

//fetches GIF data from the given API URL and sends it to renderGifs()
function loadGifs(url) {
    toggleSpinner(true);
    fetch(url)
        .then(res => res.json())
        .then(data => {
            toggleSpinner(false);
            if (!data.data || data.data.length === 0) return renderMessage("No results found.");
            const gifs = data.data.map(gif => ({
                id: gif.id,
                imgURL: gif.images.fixed_width_small.url,
                giphyURL: gif.url,
                rating: gif.rating.toUpperCase()
            }));
            renderGifs(gifs);
        })
        .catch(err => {
            toggleSpinner(false);
            renderMessage("Error loading GIFs.");
        });
}

function renderMessage(msg) {
    document.getElementById("content").innerHTML = `<p>${msg}</p>`;
    document.querySelector("#status span").innerText = msg;
}

//takes an array of GIF data and renders them as boxes in the DOM
function renderGifs(gifs) {
    const favoriteIds = (JSON.parse(localStorage.getItem("favorites")) || []).map(g => g.id);
    let html = gifs.map(gif => `
    <div class='result'>
      <span>Rating: ${gif.rating}</span>
      <img src='${gif.imgURL}' alt='GIF' />
      <span><a href='${gif.giphyURL}' target='_blank'>View on Giphy</a></span>
      <button class='copy-button' onclick="copyToClipboard('${gif.giphyURL}')">Copy Link</button>
      <button class='favorite-button' onclick="toggleFavorite('${gif.id}', '${gif.imgURL}', '${gif.giphyURL}', '${gif.rating}')">
        ${favoriteIds.includes(gif.id) ? "✔ Favorited" : "❤️ Favorite"}
      </button>
    </div>`).join("");

    document.getElementById("content").innerHTML = html;
    document.querySelector("#status span").innerText = `Showing ${gifs.length} GIFs`;
}

//adds or removes a GIF from localStorage favorites and updates the display
function toggleFavorite(id, imgURL, giphyURL, rating) {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const index = favorites.findIndex(g => g.id === id);
    if (index !== -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({ id, imgURL, giphyURL, rating });
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    if (currentMode === "favorites") showFavorites();
    else renderGifs((favorites.length && currentMode !== "favorites") ? favorites : []);
    if (currentMode === "search") handleSearch(lastSearch);
    if (currentMode === "trending") showTrending();
}

//copies the given URL string to the user's clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        console.log("Copied to clipboard");
    });
}

//shows or hides the loading spinner based on a boolean
function toggleSpinner(show) {
    document.getElementById("spinner").style.display = show ? "inline" : "none";
}

document.getElementById("search-tab").onclick = () => {
    offset = 0;
    handleSearch(lastSearch);
};

document.getElementById("trending-tab").onclick = () => {
    offset = 0;
    showTrending();
};






//note: i nearly lost my mind with this javascript...