from rest_framework.decorators import api_view
from rest_framework.response import Response
import google.generativeai as genai
import os
from dotenv import load_dotenv
import json

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# 🧠 simple in-memory chat history
chat_history = []

@api_view(['POST'])
def ai_chat(request):
    try:
        message = request.data.get("message")
        userData = request.data.get("userData", {})

        income = userData.get("income", 0)
        savings = userData.get("savings", 0)
        expenses = userData.get("expenses", 0)

        # Add user message to memory
        chat_history.append(f"User: {message}")

        # 🧠 Prompt with structured JSON requirement
        prompt = f"""
You are an expert AI financial advisor for Gen-Z users.

Conversation so far:
{chr(10).join(chat_history)}

User Financial Data:
Income: ₹{income}
Savings: ₹{savings}
Expenses: ₹{expenses}

User Question:
{message}

IMPORTANT:
Respond ONLY in JSON format:

{{
  "summary": "...",
  "financial_analysis": {{
    "income_analysis": "...",
    "expense_analysis": "...",
    "savings_analysis": "..."
  }},
  "affordability": {{
    "can_afford": "yes/no",
    "recommended_budget": "₹ amount",
    "reason": "..."
  }},
  "monthly_plan": {{
    "recommended_savings": "₹ amount",
    "recommended_spending": "₹ amount",
    "investment_suggestion": "..."
  }},
  "risk_assessment": {{
    "level": "low/medium/high",
    "reason": "..."
  }},
  "action_steps": [
    "step 1",
    "step 2",
    "step 3"
  ],
  "pro_tip": "..."
}}

Rules:
- No text outside JSON
- Use ₹ values
- Be practical and clear
"""

        model = genai.GenerativeModel("gemini-3-flash-preview")

        response = model.generate_content(prompt)

        reply_text = response.text

        # 🧠 Save AI response in memory
        chat_history.append(f"AI: {reply_text}")

        # 🔥 Convert string → JSON
        try:
            reply_json = json.loads(reply_text)
        except:
            reply_json = {
                "raw_response": reply_text
            }

        return Response(reply_json)

    except Exception as e:
        return Response({
            "error": str(e)
        })