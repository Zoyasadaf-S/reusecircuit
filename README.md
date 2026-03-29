# ♻️ ReuseCircuit

> AI-powered e-waste decision platform. Diagnose faulty devices, replace parts or sell healthy ones.

---

## 🚀 Setup & Run

### 1. Backend (Flask)
```bash
cd backend
pip install -r requirements.txt
```

Open `services/gemini.py` and replace:
```python
genai.configure(api_key="YOUR_GEMINI_API_KEY")
```

Then run:
```bash
python app.py
# Runs on http://localhost:5000
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## 🗺️ Pages

| Route | Page | Description |
|---|---|---|
| `/` | Home | Device input form |
| `/diagnosis` | Diagnosis | AI report — damaged & healthy parts |
| `/replace` | Replace Parts | Buy parts from dealers (marketplace) |
| `/sell` | Sell Parts | List healthy parts for dealers |
| `/dealer` | Dealer Dashboard | Dealer buy/sell tabs |

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/diagnose` | AI diagnosis via Gemini |
| GET | `/parts?part=Display Panel` | Fetch dealer listings by part name |
| POST | `/sell` | List healthy parts for sale |
| GET | `/sell/listings` | Get all user sell listings |

---

## 🛠 Tech Stack
- **Frontend**: React + React Router + Tailwind CSS
- **Backend**: Flask + Flask-CORS
- **AI**: Google Gemini 2.5 Flash
- **Fonts**: Syne + DM Sans (Google Fonts)
