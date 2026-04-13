# FinZ - Unified AI Financial Hub 🚀

FinZ is a premium, state-of-the-art personal finance management platform designed for the modern investor. It seamlessly bridges the gap between **Traditional Finance (Fiat/Stocks/Mutual Funds)** and **Web3 (Blockchain/Crypto)**, providing a single source of truth for your entire net worth.

![Project Preview](https://github.com/irasodhi/FinZ-Caffeine-Coders/blob/main/public/preview.png?raw=true) *(Note: Add your dashboard screenshot to public/preview.png)*

## 🌟 Key Features

### 1. AI Morning Brief
Transform hours of manual market research into a **20-second actionable brief**. Our AI synthesizes live portfolio data, global news sentiment, and historical context to deliver high-conviction investment verdicts tailored specifically to your holdings.

### 2. Unified Command Center
A premium **glassmorphic interface** that consolidates:
- **Traditional**: Bank Balances, Stocks, and Mutual Funds.
- **Web3**: Real-time MetaMask wallet tracking (ETH/ERC-20).
- **Eliminate Fragmentation**: No more manual XLSX exports or switching between 5 different apps.

### 3. ML Analytics Engine
- **Anomaly Detection**: Real-time alerts for unusual spending patterns.
- **Spending Forecasts**: Predicts future balances based on historical trends.
- **Risk Scoring**: Automated portfolio risk assessment using Machine Learning.

### 4. AI Wealth Advisor
A goal-centric chatbot assistant. Tell it your life goals (e.g., "Save for a house in 5 years"), and it provides tailored investment strategies based on your **actual** financial data.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Material UI (MUI), Radix UI
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Blockchain**: Ethers.js

### Backend
- **Framework**: Django 6 (Python)
- **API**: Django REST Framework (DRF)
- **Database**: SQLite3
- **CORS**: django-cors-headers

### AI & Data
- **LLM**: Google Gemini (Direct integration)
- **Inference**: GROQ API
- **Market Data**: Alpha Vantage
- **News Logic**: Global News Sentiment Analysis

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (3.11+)
- Git

### 1. Repository Setup
```bash
git clone https://github.com/irasodhi/FinZ-Caffeine-Coders.git
cd FinZ-Caffeine-Coders
```

### 2. Frontend Installation
```bash
# Navigate to root
npm install

# Setup Environment Variables
# Copy .env.example to .env and add your API keys
cp .env.example .env

# Run Development Server
npm run dev
```

### 3. Backend Installation
```bash
cd project/backend

# Install Dependencies
pip install django djangorestframework django-cors-headers google-generative-ai

# Setup Environment Variables
# Copy .env.example to .env and add your API keys
cp .env.example .env

# Run Migrations & Server
python manage.py migrate
python manage.py runserver
```

---

## 📡 API & External Services

| Service | Purpose |
| :--- | :--- |
| **Google Gemini** | AI Chatbot, Portfolio Analysis, Morning Brief generation. |
| **Alpha Vantage** | Real-time Stock and Mutual Fund pricing. |
| **News API** | Gathering global financial news for AI synthesis. |
| **GROQ** | Ultra-fast LLM inference for real-time advisor responses. |
| **MetaMask** | Web3 wallet connection and ETH balance tracking. |

---

## 🔒 Security
FinZ uses professional-grade security practices. **Environment variables (.env)** are strictly excluded from version control to protect your API keys. Refer to `.env.example` for the required configuration.

---

### Developed for FinZ-Caffeine-Coders Hackathon 🏆
*Empowering individuals with intelligence over data.*
