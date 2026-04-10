# from flask import Flask, render_template, jsonify
# import json
# import os
# from dotenv import load_dotenv
# from flask import Flask, render_template, jsonify, request

# app = Flask(__name__)

# load_dotenv()

# GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
# print("Gemini Key Loaded:", GEMINI_API_KEY)

# # Load place data once when app starts
# DATA_FILE = os.path.join("data", "places.json")


# def load_places():
#     try:
#         with open(DATA_FILE, "r", encoding="utf-8") as file:
#             return json.load(file)
#     except Exception as e:
#         print(f"Error loading places.json: {e}")
#         return []


# places_data = load_places()


# @app.route("/")
# def home():
#     return render_template("index.html")


# # Send all Karnataka place data to frontend
# @app.route("/api/places")
# def get_places():
#     return jsonify(places_data)


# # Simple category filter if needed later
# @app.route("/api/places/<category>")
# def get_places_by_category(category):
#     filtered = [
#         place for place in places_data
#         if place.get("category", "").lower() == category.lower()
#     ]
#     return jsonify(filtered)


# if __name__ == "__main__":
#     app.run(debug=True)


# app = Flask(__name__)

# # Load place data once when app starts
# DATA_FILE = os.path.join("data", "places.json")


# def load_places():
#     try:
#         with open(DATA_FILE, "r", encoding="utf-8") as file:
#             return json.load(file)
#     except Exception as e:
#         print(f"Error loading places.json: {e}")
#         return []


# places_data = load_places()


# @app.route("/")
# def home():
#     return render_template("index.html")


# # Send all Karnataka place data to frontend
# @app.route("/api/places")
# def get_places():
#     return jsonify(places_data)


# # Simple category filter if needed later
# @app.route("/api/places/<category>")
# def get_places_by_category(category):
#     filtered = [
#         place for place in places_data
#         if place.get("category", "").lower() == category.lower()
#     ]
#     return jsonify(filtered)



# @app.route("/api/ai-place-info", methods=["POST"])
# def ai_place_info():
#     try:
#         data = request.json

#         name = data.get("name", "")
#         category = data.get("category", "")
#         city = data.get("city", "")
#         address = data.get("address", "")
#         description = data.get("description", "")

#         prompt = f"""
# You are an expert Karnataka travel and local guide assistant.

# Generate a short, attractive, professional, realistic and visitor-friendly description for this place.

# Place Name: {name}
# Category: {category}
# City: {city}
# Address: {address}
# Existing Information: {description}

# Instructions:
# - Write in a natural tourism style.
# - Keep the response between 80 and 140 words.
# - Mention what the place is known for.
# - Mention what kind of visitors may enjoy it.
# - Mention the best reason to visit.
# - Adapt the description automatically depending on the category:
#     restaurant -> food, ambience, famous dishes, local taste
#     shop -> what is special to buy there
#     stay -> comfort, atmosphere, ideal visitors
#     hidden/trip -> scenery, uniqueness, best visiting experience
#     contributor -> local recommendation feel
# - If exact timings, offers, or live updates are not available, do not invent them.
# - Do not use headings.
# - Do not use bullet points.
# - Do not mention that you are AI.
# - Keep the tone polished and professional.
# """

#         response = requests.post(
#             f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}",
#             headers={
#                 "Content-Type": "application/json"
#             },
#             json={
#                 "contents": [
#                     {
#                         "parts": [
#                             {
#                                 "text": prompt
#                             }
#                         ]
#                     }
#                 ]
#             }
#         )
        
#         print(response.status_code)
#         print(response.text)

#         result = response.json()

#         ai_text = result["candidates"][0]["content"]["parts"][0]["text"]

#         return jsonify({
#             "success": True,
#             "text": ai_text
#         })

#     except Exception as e:
#         return jsonify({
#             "success": False,
#             "text": f"Unable to generate AI details right now. {str(e)}"
#         })



# if __name__ == "__main__":
#     app.run(debug=True)

from flask import Flask, render_template, jsonify, request
import json
import os
from google import genai
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Initialize the Gemini Client
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY)

# File path for local data
DATA_FILE = os.path.join("data", "places.json")

def load_places():
    """Loads place data from the local JSON file."""
    try:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, "r", encoding="utf-8") as file:
                return json.load(file)
        return []
    except Exception as e:
        print(f"Error loading places: {e}")
        return []

# Cache the data in memory
places_data = load_places()

@app.route("/")
def home():
    """Renders the main map interface."""
    return render_template("index.html")

@app.route("/api/places")
def get_places():
    """Returns all available places."""
    return jsonify(places_data)

@app.route("/api/places/<category>")
def get_places_by_category(category):
    """Returns places filtered by category."""
    if category.lower() == "all":
        return jsonify(places_data)
    
    filtered = [p for p in places_data if p.get("category", "").lower() == category.lower()]
    return jsonify(filtered)

@app.route("/api/ai-place-info", methods=["POST"])
def ai_place_info():
    """Generates AI insights using the official google-genai SDK."""
    try:
        place = request.json
        if not place:
            return jsonify({"success": False, "text": "No data received"}), 400

        # Construct a targeted prompt for the AI
        prompt_text = (
            f"Write a professional and engaging 100-word travel guide for {place.get('name')} "
            f"located in {place.get('city', 'Karnataka')}. "
            f"The category is {place.get('category')}. "
            f"Focus on the unique atmosphere and the top reason why a traveler should visit."
        )

        # Call the Gemini API using the SDK logic you confirmed works
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt_text
        )

        if response.text:
            return jsonify({
                "success": True, 
                "text": response.text
            })
        else:
            return jsonify({
                "success": False, 
                "text": "The AI returned an empty response."
            })

    except Exception as e:
        # Log the error to the terminal for debugging
        print(f"AI Generation Error: {str(e)}")
        return jsonify({
            "success": False, 
            "text": f"Error: {str(e)}"
        }), 500

if __name__ == "__main__":
    app.run(debug=True)