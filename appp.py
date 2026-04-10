from google import genai

# Replace with your actual Gemini API key
API_KEY = "YOUR_GEMINI_API_KEY"

client = genai.Client(api_key=API_KEY)

try:
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Explain about deep space"
    )

    print("✅ API Key is working!")
    print("\nResponse:\n")
    print(response.text)

except Exception as e:
    print("❌ API Key is not working or there is an error.")
    print(e)