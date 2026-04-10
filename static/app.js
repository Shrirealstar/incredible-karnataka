// const map = L.map("map").setView([15.3173, 75.7139], 7);

// L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
//     attribution: "&copy; OpenStreetMap contributors"
// }).addTo(map);

// fetch("/static/karnataka.geojson")
//     .then(response => response.json())
//     .then(data => {
//         const karnatakaLayer = L.geoJSON(data, {
//             style: {
//                 color: "#ff6600",
//                 weight: 3,
//                 fillColor: "#ffcc99",
//                 fillOpacity: 0.15
//             }
//         }).addTo(map);

//         map.fitBounds(karnatakaLayer.getBounds());
//     });

// let userLocation = null;
// let markers = [];
// let allPlacesData = [];

// // Current location
// if (navigator.geolocation) {
//     navigator.geolocation.getCurrentPosition(position => {
//         userLocation = [
//             position.coords.latitude,
//             position.coords.longitude
//         ];

//         L.marker(userLocation)
//             .addTo(map)
//             .bindPopup("Your Current Location")
//             .openPopup();
//     });
// }

// // Marker Colors
// function getMarkerColor(category) {
//     switch (category) {
//         case "restaurant":
//             return "red";
//         case "shop":
//             return "blue";
//         case "hidden":
//             return "green";
//         case "stay":
//             return "purple";
//         case "contributor":
//             return "orange";
//         case "trip":
//             return "pink";
//         default:
//             return "gold";
//     }
// }

// // Distance
// function distanceInKm(lat1, lon1, lat2, lon2) {
//     const R = 6371;

//     const dLat = (lat2 - lat1) * Math.PI / 180;
//     const dLon = (lon2 - lon1) * Math.PI / 180;

//     const a =
//         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//         Math.cos(lat1 * Math.PI / 180) *
//         Math.cos(lat2 * Math.PI / 180) *
//         Math.sin(dLon / 2) * Math.sin(dLon / 2);

//     return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
// }

// // Directions
// function openDirections(lat, lng) {
//     let url;

//     if (userLocation) {
//         url = `https://www.google.com/maps/dir/${userLocation[0]},${userLocation[1]}/${lat},${lng}`;
//     } else {
//         url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
//     }

//     window.open(url, "_blank");
// }

// // Load Places
// function loadPlaces(category = "all") {
//     markers.forEach(marker => map.removeLayer(marker));
//     markers = [];

//     const apiUrl =
//         category === "all"
//             ? "/api/places"
//             : `/api/places/${category}`;

//     fetch(apiUrl)
//         .then(response => response.json())
//         .then(data => {

//             // Local Picks and Trip distance filter
//             if ((category === "contributor" || category === "trip") && userLocation) {
//                 const selectedDistance = parseInt(
//                     document.getElementById("distance-filter").value
//                 );

//                 data = data.filter(place => {
//                     const km = distanceInKm(
//                         userLocation[0],
//                         userLocation[1],
//                         place.lat,
//                         place.lng
//                     );

//                     return km <= selectedDistance;
//                 });

//                 // Nearest first
//                 data.sort((a, b) => {
//                     const distA = distanceInKm(
//                         userLocation[0],
//                         userLocation[1],
//                         a.lat,
//                         a.lng
//                     );

//                     const distB = distanceInKm(
//                         userLocation[0],
//                         userLocation[1],
//                         b.lat,
//                         b.lng
//                     );

//                     return distA - distB;
//                 });
//             }

//             markers.forEach(marker => map.removeLayer(marker));
//             markers = [];

//             data.forEach(place => {
//                 const marker = L.circleMarker([place.lat, place.lng], {
//                     radius: 8,
//                     color: getMarkerColor(place.category),
//                     fillColor: getMarkerColor(place.category),
//                     fillOpacity: 0.9,
//                     weight: 2
//                 }).addTo(map);

//                 const distanceText = userLocation
//                     ? `<p><b>Distance:</b> ${distanceInKm(
//                         userLocation[0],
//                         userLocation[1],
//                         place.lat,
//                         place.lng
//                     ).toFixed(1)} km</p>`
//                     : "";

//                             marker.bindPopup(`
//                 <div class="popup-card">
//                     <h3>${place.name}</h3>
//                     <p><b>Category:</b> ${place.category}</p>
//                     <p>${place.description}</p>

//                     <div id="ai-section-${place.id}">
//                         <button class="ai-btn" onclick="loadAIInfo('${place.id}')">
//                             ✨ AI Insights
//                         </button>

//                         <div class="ai-content" id="ai-content-${place.id}">
//                             Click to generate smart details about this place.
//                         </div>
//                     </div>

//                     <button onclick="openDirections(${place.lat}, ${place.lng})">
//                         Directions
//                     </button>
//                 </div>
//             `);

//                 markers.push(marker);
//             });
//         });
// }

// // Filter Buttons
// document.querySelectorAll(".filter-btn").forEach(button => {
//     button.addEventListener("click", () => {
//         document
//             .querySelectorAll(".filter-btn")
//             .forEach(btn => btn.classList.remove("active"));

//         button.classList.add("active");

//         loadPlaces(button.dataset.category);
//     });
// });

// // Distance Change
// document.getElementById("distance-filter").addEventListener("change", () => {
//     const activeButton = document.querySelector(".filter-btn.active");
//     loadPlaces(activeButton.dataset.category);
// });

// // Search
// const searchBox = document.getElementById("search-box");
// const searchResults = document.getElementById("search-results");

// fetch("/api/places")
//     .then(res => res.json())
//     .then(data => {
//         allPlacesData = data;
//     });

// searchBox.addEventListener("keyup", function () {
//     const query = this.value.toLowerCase().trim();

//     searchResults.innerHTML = "";

//     if (query.length === 0) {
//         searchResults.style.display = "none";
//         return;
//     }

//     let filtered = allPlacesData.filter(place => {
//         return (
//             (place.name && place.name.toLowerCase().includes(query)) ||
//             (place.city && place.city.toLowerCase().includes(query)) ||
//             (place.description && place.description.toLowerCase().includes(query))
//         );
//     });

//     filtered.sort((a, b) => {
//         const aStarts = a.name.toLowerCase().startsWith(query) ? 0 : 1;
//         const bStarts = b.name.toLowerCase().startsWith(query) ? 0 : 1;

//         if (aStarts !== bStarts) {
//             return aStarts - bStarts;
//         }

//         if (userLocation) {
//             const distA = distanceInKm(
//                 userLocation[0],
//                 userLocation[1],
//                 a.lat,
//                 a.lng
//             );

//             const distB = distanceInKm(
//                 userLocation[0],
//                 userLocation[1],
//                 b.lat,
//                 b.lng
//             );

//             return distA - distB;
//         }

//         return 0;
//     });

//     filtered.forEach(place => {
//         const distanceText = userLocation
//             ? `${distanceInKm(
//                 userLocation[0],
//                 userLocation[1],
//                 place.lat,
//                 place.lng
//             ).toFixed(1)} km away`
//             : "";

//         const div = document.createElement("div");
//         div.className = "search-item";

//         div.innerHTML = `
//             <strong>${place.name}</strong><br>
//             <small>
//                 ${place.category} • ${place.city || ""}
//                 ${distanceText ? `• ${distanceText}` : ""}
//             </small>
//         `;

//         div.onclick = () => {
//             const activeCategory = document.querySelector(".filter-btn.active").dataset.category;
//             loadPlaces(activeCategory);

//             setTimeout(() => {
//                 map.setView([place.lat, place.lng], 16);

//                 markers.forEach(marker => {
//                     const pos = marker.getLatLng();

//                     if (
//                         Math.abs(pos.lat - place.lat) < 0.0001 &&
//                         Math.abs(pos.lng - place.lng) < 0.0001
//                     ) {
//                         marker.openPopup();
//                     }
//                 });
//             }, 300);

//             searchResults.style.display = "none";
//             searchBox.value = place.name;
//         };

//         searchResults.appendChild(div);
//     });

//     searchResults.style.display =
//         filtered.length > 0 ? "block" : "none";
// });

// // Hide search results when clicking outside
// document.addEventListener("click", e => {
//     if (!document.querySelector(".search-container").contains(e.target)) {
//         searchResults.style.display = "none";
//     }
// });

// // Initial Load
// loadPlaces();


const map = L.map("map").setView([15.3173, 75.7139], 7);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
}).addTo(map);

let userLocation = null;
let markers = [];
let allPlacesData = [];

// Get User Location
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
        userLocation = [position.coords.latitude, position.coords.longitude];
        L.marker(userLocation).addTo(map).bindPopup("You are here").openPopup();
    });
}

// Function to handle showing details (AI + Directions)
async function showDetails(place) {
    const panel = document.getElementById("info-panel");
    panel.classList.remove("hidden");
    
    document.getElementById("place-name").innerText = place.name;
    document.getElementById("place-category").innerText = place.category.toUpperCase();
    const descBox = document.getElementById("place-description");
    descBox.innerHTML = "<em>✨ AI is analyzing this location...</em>";

    // Set Directions link
    const dirBtn = document.getElementById("direction-btn");
    dirBtn.onclick = () => {
        const url = userLocation 
            ? `https://www.google.com/maps/dir/${userLocation[0]},${userLocation[1]}/${place.lat},${place.lng}`
            : `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
        window.open(url, "_blank");
    };

    // Auto-fetch AI insights
    try {
        const res = await fetch("/api/ai-place-info", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(place)
        });
        const data = await res.json();
        descBox.innerText = data.success ? data.text : place.description;
    } catch (e) {
        descBox.innerText = place.description;
    }
}

// Load Places with Filter Logic
function loadPlaces(category = "all") {
    // Clear old markers
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    const url = category === "all" ? "/api/places" : `/api/places/${category}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            data.forEach(place => {
                const marker = L.circleMarker([place.lat, place.lng], {
                    radius: 9,
                    color: "#ff6600",
                    fillOpacity: 0.8
                }).addTo(map);

                marker.on("click", () => {
                    map.setView([place.lat, place.lng], 14);
                    showDetails(place);
                });
                markers.push(marker);
            });
        });
}

// Filter Event Listeners
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        loadPlaces(btn.dataset.category);
    });
});

// Search Logic
document.getElementById("search-box").addEventListener("input", function(e) {
    const query = e.target.value.toLowerCase();
    const resultsDiv = document.getElementById("search-results");
    resultsDiv.innerHTML = "";

    if (query.length < 2) { resultsDiv.style.display = "none"; return; }

    fetch("/api/places")
        .then(res => res.json())
        .then(allPlaces => {
            const filtered = allPlaces.filter(p => p.name.toLowerCase().includes(query));
            filtered.slice(0, 5).forEach(place => {
                const item = document.createElement("div");
                item.className = "search-item";
                item.innerHTML = `<strong>${place.name}</strong><br><small>${place.category}</small>`;
                item.onclick = () => {
                    map.setView([place.lat, place.lng], 15);
                    showDetails(place);
                    resultsDiv.style.display = "none";
                };
                resultsDiv.appendChild(item);
            });
            resultsDiv.style.display = filtered.length ? "block" : "none";
        });
});

// Initial Load
loadPlaces();