import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

try:
    # Testing models
    model_name = "gemini-3-flash-preview"
    # model_name = "gemini-1.5-flash"
    print(f"Testing model: {model_name}")
    model = genai.GenerativeModel(model_name)
    response = model.generate_content("Hello! Say 'Ready' if you are up and running.")
    print("RESPONSE:", response.text)
except Exception as e:
    print(f"ERROR: {str(e)}")
