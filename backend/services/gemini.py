import google.generativeai as genai
import json
import re

GEMINI_API_KEY = "AIzaSyAU3aZL9lE7rnB2gz5JeZ1-nOTo6lN1CKI"
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

def diagnose_device(device_model, age, fault):
    prompt = f"""
You are an expert electronics repair engineer.
Device: {device_model}
Age: {age}
Fault reported: {fault}

Analyze the device and return ONLY a valid JSON object with no extra text, no markdown, no backticks:
{{
  "summary": "One line diagnosis summary",
  "damaged_parts": [
    {{
      "part": "Part name",
      "reason": "Why it is damaged based on fault and age",
      "severity": "High or Medium or Low",
      "replacement_cost_inr": 1500
    }}
  ],
  "healthy_parts": [
    {{
      "part": "Part name",
      "condition": "Good or Fair",
      "resale_value_inr": 2000
    }}
  ],
  "total_resale_value_inr": 5000
}}
"""
    response = model.generate_content(prompt)
    text = response.text.strip()
    text = re.sub(r"```json|```", "", text).strip()
    return json.loads(text)