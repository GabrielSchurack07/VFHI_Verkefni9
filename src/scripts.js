/**
 * @file
 * @description 
*/

import { sleep, error } from "./lib/helpers.js";

/**
 * @param {string} selector 
 * @returns {HTMLElement|null}
*/

function $(selector) {
  return document.querySelector(selector);
}

/**
 * @param {string} url
 * @returns {Promise<object>}
*/

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Villa: ${response.status}`);
  }
  return response.json();
}

/**
 * @param {Array} artworks
 */
function showResults(artworks) {
  const results = $(".results");
  results.innerHTML = "";

  if (artworks.length === 0) {
    results.innerHTML = "<p>Engin verk fundust.</p>";
    return;
  }

  const list = document.createElement("ul");
  list.classList.add("art-list");

  artworks.forEach((art) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `?id=${art.id}`;
    link.textContent = art.title;
    item.appendChild(link);
    list.appendChild(item);
  });

  results.appendChild(list);
}

/**
 * @param {object} data
 */
function showArtwork(data) {
  const container = $(".art-searcher");
  const imageHTML = data.image_id
    ? `<img 
        src="https://www.artic.edu/iiif/2/${data.image_id}/full/843,/0/default.jpg" 
        alt="${data.thumbnail?.alt_text || data.title}" 
        loading="lazy"
        style="max-width:100%;border-radius:8px;margin-top:1rem"/>`
    : data.thumbnail
    ? `<img 
        src="${data.thumbnail.lqip}" 
        alt="${data.thumbnail.alt_text}" 
        width="300"
        style="border-radius:8px;margin-top:1rem"/>`
    : "";

  container.innerHTML = `
    <button class="back">← Til baka</button>
    <h2>${data.title}</h2>
    <p><strong>Listamaður:</strong> ${data.artist_title || "Óþekktur"}</p>
    <p><strong>Ár:</strong> ${data.date_display || "—"}</p>
    <p><strong>Tækni:</strong> ${data.medium_display || "—"}</p>
    <p><strong>Staðsetning:</strong> ${data.gallery_title || "—"}</p>
    ${imageHTML}
    <p>${data.short_description || ""}</p>
  `;

  $(".back").addEventListener("click", () => {
    window.history.pushState({}, "", window.location.pathname);
    render();
  });
}

/**
 * @param {string} query
*/
async function searchArtworks(query) {
  const results = $(".results");
  results.innerHTML = "<p>Leita...</p>";

  try {
    if (query.includes("slow")) await sleep(5);
    if (query.includes("error")) await error();

    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(
      query
    )}`;
    const json = await fetchJSON(url);

    showResults(json.data);
  } catch (err) {
    results.innerHTML = `<p class="error">Villa við leit: ${err.message}</p>`;
  }
}

function setupSearch() {
  const container = $(".art-searcher");
  container.innerHTML = `
    <form class="search-form">
      <label for="query">Leitarorð:</label>
      <input id="query" type="text" required />
      <button>Leita</button>
    </form>
    <div class="results"></div>
  `;

  const form = $(".search-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = $("#query").value.trim();
    if (query) searchArtworks(query);
  });
}

async function render() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (id) {
    const container = $(".art-searcher");
    container.innerHTML = "<p>Hleð verki...</p>";
    try {
      const url = `https://api.artic.edu/api/v1/artworks/${id}`;
      const json = await fetchJSON(url);
      showArtwork(json.data);
    } catch (err) {
      container.innerHTML = `<p class="error">Villa við að sækja verk: ${err.message}</p>`;
    }
  } else {
    setupSearch();
  }
}

document.addEventListener("DOMContentLoaded", render);