import json
import os
import time
import requests

# -----------------------------
# Change only these 2 lines
# -----------------------------
CITY_NAME = "Bengaluru Central"
BOUNDING_BOX = "12.90,77.50,13.05,77.65"

# Examples:
# Mysuru         -> "11.95,76.45,12.45,77.05"
# Mangaluru      -> "12.75,74.75,13.20,75.10"
# Coorg          -> "12.00,75.50,12.75,76.20"
# Chikkamagaluru -> "13.00,75.50,13.70,76.10"

# -----------------------------
# File paths
# -----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_FILE = os.path.join(BASE_DIR, "data", "places.json")

# Create data folder if not exists
os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)

# -----------------------------
# Overpass API
# -----------------------------
OVERPASS_URL = "https://overpass.kumi.systems/api/interpreter"
# Run only ONE category at a time to avoid timeout/rate limit
# QUERIES = {
#     "restaurant": [
#         f'node["amenity"="restaurant"]({BOUNDING_BOX});'
#     ]
# }

# Later change to one of these and rerun:
#
# QUERIES = {
#     "shop": [
#         f'node["shop"]({BOUNDING_BOX});'
#     ]
# }
#
# QUERIES = {
#     "stay": [
#         f'node["tourism"="hotel"]({BOUNDING_BOX});',
#         f'node["tourism"="guest_house"]({BOUNDING_BOX});'
#     ]
# }
#
# QUERIES = {
#     "hidden": [
#         f'node["tourism"="attraction"]({BOUNDING_BOX});',
#         f'node["historic"]({BOUNDING_BOX});'
#     ]
# }

# QUERIES = {
#     "trip": [
#         #f'node["tourism"="viewpoint"]({BOUNDING_BOX});'
#         # f'node["tourism"="picnic_site"]({BOUNDING_BOX});'
#          f'node["leisure"="park"]({BOUNDING_BOX});'
#     ]
# }

def build_description(tags, category):
    info = []

    if tags.get("cuisine"):
        info.append(f"Cuisine: {tags['cuisine']}")

    if tags.get("description"):
        info.append(tags["description"])

    if tags.get("opening_hours"):
        info.append(f"Open: {tags['opening_hours']}")

    if tags.get("phone"):
        info.append(f"Phone: {tags['phone']}")

    if tags.get("website"):
        info.append(f"Website: {tags['website']}")

    if not info:
        if category == "restaurant":
            return "Authentic local restaurant."
        elif category == "shop":
            return "Traditional local shop."
        elif category == "stay":
            return "Local stay or homestay."
        elif category == "trip":
            return "Good place for outing, viewpoint, picnic, or short trip."
        return "Interesting hidden place."

    return " | ".join(info)


# -----------------------------
# Load old data
# -----------------------------
if os.path.exists(DATA_FILE):
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        try:
            existing_places = json.load(f)
        except:
            existing_places = []
else:
    existing_places = []

existing_ids = {place.get("id") for place in existing_places}

# -----------------------------
# Fetch new data
# -----------------------------
new_places = []

for category, queries in QUERIES.items():
    print(f"Fetching {category}...")

    for query in queries:
        overpass_query = f"""
        [out:json][timeout:60];
        {query}
        out body;
        """

        try:
            response = requests.post(
                OVERPASS_URL,
                data=overpass_query.encode("utf-8"),
                headers={"Content-Type": "text/plain"},
                timeout=120
            )

            if response.status_code != 200:
                print(f"Overpass error {response.status_code}")
                print(response.text[:300])
                continue

            data = response.json()

            for item in data.get("elements", []):
                tags = item.get("tags", {})

                if "name" not in tags:
                    continue

                place_id = f"{category}_{item['id']}"

                if place_id in existing_ids:
                    continue

                place = {
                    "id": place_id,
                    "name": tags.get("name"),
                    "category": category,
                    "city": CITY_NAME,
                    "lat": item.get("lat"),
                    "lng": item.get("lon"),
                    "description": build_description(tags, category),
                    "address": (
                        tags.get("addr:full")
                        or f"{tags.get('addr:street', '')}, {tags.get('addr:city', '')}".strip(", ")
                    ),
                    "phone": tags.get("phone", ""),
                    "website": tags.get("website", "")
                }

                new_places.append(place)
                existing_ids.add(place_id)

            print(f"Added {len(new_places)} places so far")

            # Important to avoid rate limit
            time.sleep(10)

        except Exception as e:
            print(f"Error: {e}")

# -----------------------------
# Save merged data
# -----------------------------
existing_places.extend(new_places)

with open(DATA_FILE, "w", encoding="utf-8") as f:
    json.dump(existing_places, f, indent=4, ensure_ascii=False)

print(f"\nDone. Added {len(new_places)} new places.")
print(f"Saved to: {DATA_FILE}")