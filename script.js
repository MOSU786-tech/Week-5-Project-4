// Legacy file kept for reference from the earlier vanilla JS iteration.
// Mentor tip: keep old prototypes until grading is done, but avoid editing them as active source.
// ====== STATE ======
let banList = []; // Array to store banned attribute values
let currentCat = null; // Store current cat data

// ====== API CONFIG ======
// Cat API documentation: https://thecatapi.com
// Note: Free tier allows 15 requests/minute without an API key
const CAT_API_URL = "https://api.thecatapi.com/v1/images/search";

// ====== DOM ELEMENTS ======
const discoverBtn = document.getElementById("discoverBtn");
const catImageContainer = document.getElementById("catImage");
const attributesDisplay = document.getElementById("attributesDisplay");
const banListDisplay = document.getElementById("banList");

// ====== EVENT LISTENERS ======
discoverBtn.addEventListener("click", fetchRandomCat);

// ====== MAIN FUNCTIONS ======

/**
 * Fetches a random cat from the API
 * Respects the ban list by retrying if banned attributes are found
 */
async function fetchRandomCat() {
  try {
    discoverBtn.disabled = true;
    discoverBtn.textContent = "⏳ Loading...";

    const cat = await getCatWithRetry();
    currentCat = cat;

    displayCat(cat);
  } catch (error) {
    console.error("Error fetching cat:", error);
    attributesDisplay.innerHTML =
      '<p style="color: red;">Error loading cat. Try again!</p>';
  } finally {
    discoverBtn.disabled = false;
    discoverBtn.textContent = "🔀 Discover";
  }
}

/**
 * Attempts to fetch a cat that doesn't match the ban list
 * Retries up to 5 times to avoid banned attributes
 */
async function getCatWithRetry(retries = 0) {
  const MAX_RETRIES = 5;

  const response = await fetch(CAT_API_URL);
  const data = await response.json();

  // API returns array, get first result
  const cat = data[0];

  // Check if this cat violates the ban list
  if (isCatBanned(cat)) {
    if (retries < MAX_RETRIES) {
      return getCatWithRetry(retries + 1);
    }
    // After max retries, return the cat anyway
    // (This can happen if many attributes are banned)
    return cat;
  }

  return cat;
}

/**
 * Checks if a cat matches any banned attributes
 */
function isCatBanned(cat) {
  const breed = cat.breeds[0]?.name || "Unknown";
  const origin = cat.breeds[0]?.origin || "Unknown";
  const temperament = cat.breeds[0]?.temperament || "Unknown";

  // Check if any of these attributes are in the ban list
  return banList.some(
    (bannedValue) =>
      bannedValue.toLowerCase() === breed.toLowerCase() ||
      bannedValue.toLowerCase() === origin.toLowerCase() ||
      bannedValue
        .toLowerCase()
        .split(",")
        .some((trait) => temperament.toLowerCase().includes(trait.trim())),
  );
}

/**
 * Displays the cat image and attributes on the page
 */
function displayCat(cat) {
  // Display image
  const imageUrl = cat.url;
  catImageContainer.innerHTML = `<img src="${imageUrl}" alt="Random cat">`;

  // Extract breed info (API always returns breeds array)
  const breed = cat.breeds[0];

  if (!breed) {
    attributesDisplay.innerHTML = "<p>No breed information available</p>";
    return;
  }

  // Extract 3 key attributes
  const attributes = [
    { label: "Breed", value: breed.name },
    { label: "Origin", value: breed.origin },
    { label: "Temperament", value: breed.temperament },
  ];

  // Render attributes
  attributesDisplay.innerHTML = attributes
    .map(
      (attr, index) => `
            <div class="attribute" data-value="${attr.value}">
                <label>${attr.label}:</label>
                <value>${attr.value}</value>
            </div>
        `,
    )
    .join("");

  // Add click listeners to attributes
  document.querySelectorAll(".attribute").forEach((element) => {
    element.addEventListener("click", () => {
      const value = element.getAttribute("data-value");
      toggleBan(value);
    });
  });
}

/**
 * Adds or removes an attribute from the ban list
 */
function toggleBan(value) {
  if (banList.includes(value)) {
    // Remove from ban list
    banList = banList.filter((item) => item !== value);
  } else {
    // Add to ban list
    banList.push(value);
  }

  updateBanListDisplay();
}

/**
 * Updates the visual ban list display
 */
function updateBanListDisplay() {
  if (banList.length === 0) {
    banListDisplay.innerHTML =
      '<p class="empty-message">No bans yet. Click attributes to ban them!</p>';
    return;
  }

  banListDisplay.innerHTML = banList
    .map(
      (item) => `
            <div class="ban-item" title="Click to remove">
                <span>${item}</span>
                <span>×</span>
            </div>
        `,
    )
    .join("");

  // Add click listeners to remove ban
  document.querySelectorAll(".ban-item").forEach((element) => {
    element.addEventListener("click", () => {
      const value = element.querySelector("span").textContent;
      toggleBan(value);
    });
  });
}

// ====== INITIALIZATION ======
console.log("🐱 Apple Product Explorer app loaded!");
console.log("Click Discover to find random cats, click attributes to ban them");
