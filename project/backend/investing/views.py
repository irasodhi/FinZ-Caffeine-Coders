from rest_framework.decorators import api_view
from rest_framework.response import Response
import os
import requests
import time
import random
import json
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables from .env file in the backend root
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path, override=True)

# ─── Configuration ───
ALPHA_VANTAGE_KEY = os.getenv("VITE_ALPHA_KEY") or os.getenv("ALPHA_VANTAGE_KEY")
NEWS_API_KEY = os.getenv("VITE_NEWS_API_KEY") or os.getenv("NEWS_API_KEY")
GROQ_API_KEY = os.getenv("VITE_GROQ_API_KEY") or os.getenv("GROQ_API_KEY")

ALPHA_VANTAGE_URL = 'https://www.alphavantage.co/query'
NEWS_API_URL = 'https://newsapi.org/v2/everything'
GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
GROQ_MODEL = 'llama-3.3-70b-versatile'

# ─── Helpers ───

def to_alpha_symbol(ticker):
    if '.' in ticker:
        return ticker
    return f"{ticker}.BSE"

def generate_sparkline(current_price, day_change_pct):
    try:
        current_price = float(current_price)
        day_change_pct = float(day_change_pct)
        # Handle cases where currentPrice is 0 to avoid DivisionByZero or weird values
        if current_price == 0:
            return [0] * 7
            
        open_price = current_price / (1 + day_change_pct / 100)
        points = 7
        data = []
        for i in range(points):
            t = i / (points - 1)
            noise = (random.random() - 0.5) * abs(current_price * 0.004)
            val = open_price + (current_price - open_price) * t + noise
            data.append(round(val, 2))
        data[-1] = round(current_price, 2)
        return data
    except:
        return [0, 0, 0, 0, 0, 0, 0]

def time_ago(iso_str):
    try:
        then = datetime.fromisoformat(iso_str.replace('Z', '+00:00'))
        now = datetime.now(then.tzinfo)
        diff = int((now - then).total_seconds())

        if diff < 3600:
            return f"{max(0, diff // 60)}m ago"
        if diff < 86400:
            return f"{diff // 3600}h ago"
        return f"{diff // 86400}d ago"
    except:
        return "recently"

# ─── Views ───

@api_view(['GET'])
def get_prices(request):
    symbols_param = request.query_params.get('symbols', '')
    if not symbols_param:
        return Response({"error": "symbols query param required"}, status=400)

    if not ALPHA_VANTAGE_KEY:
        return Response({"error": "ALPHA_VANTAGE_KEY not set"}, status=500)

    symbols = [s.strip() for s in symbols_param.split(',') if s.strip()]
    results = {}
    rate_limited_count = 0

    for i, ticker in enumerate(symbols):
        if i > 0:
            time.sleep(0.3)  # Sequential delay to respect rate limits

        symbol = to_alpha_symbol(ticker)
        url = f"{ALPHA_VANTAGE_URL}?function=GLOBAL_QUOTE&symbol={symbol}&apikey={ALPHA_VANTAGE_KEY}"
        
        try:
            res = requests.get(url, timeout=8)
            data = res.json()

            if "Note" in data or "Information" in data:
                rate_limited_count += 1
                results[ticker] = None
                continue

            quote = data.get('Global Quote')
            if not quote or '05. price' not in quote:
                results[ticker] = None
                continue

            price = float(quote['05. price'])
            change = float(quote['09. change'])
            change_pct = float(quote['10. change percent'].replace('%', ''))
            prev_close = float(quote['08. previous close'])

            results[ticker] = {
                "price": round(price, 2),
                "change": round(change, 2),
                "changePercent": round(change_pct, 2),
                "prevClose": round(prev_close, 2),
                "sparkData": generate_sparkline(price, change_pct),
                "rateLimited": False
            }
        except Exception as e:
            results[ticker] = None

    return Response({
        "prices": results,
        "rateLimitedCount": rate_limited_count,
        "totalRequested": len(symbols)
    })

@api_view(['GET'])
def get_news(request):
    tickers_param = request.query_params.get('tickers', '')
    if not tickers_param:
        return Response({"error": "tickers query param required"}, status=400)

    if not NEWS_API_KEY:
        return Response({"error": "NEWS_API_KEY not set"}, status=500)

    tickers = [s.strip() for s in tickers_param.split(',') if s.strip()]
    query = f"({' OR '.join(tickers[:4])}) AND (India OR NSE OR BSE OR stock OR shares)"
    
    params = {
        'q': query,
        'language': 'en',
        'sortBy': 'publishedAt',
        'pageSize': 20,
        'apiKey': NEWS_API_KEY
    }

    try:
        res = requests.get(NEWS_API_URL, params=params, timeout=10)
        data = res.json()

        if data.get('status') != 'ok':
            return Response({"error": data.get('message', 'NewsAPI error')}, status=500)

        articles = []
        for a in data.get('articles', []):
            if a.get('title') and a.get('url') and "[Removed]" not in a.get('title'):
                articles.append({
                    "title": a['title'],
                    "source": a.get('source', {}).get('name', 'Unknown'),
                    "publishedAt": a['publishedAt'],
                    "timeAgo": time_ago(a['publishedAt']),
                    "url": a['url'],
                    "description": a.get('description')
                })
        
        articles = articles[:15]
        
        by_ticker = {}
        for ticker in tickers:
            matches = [a for a in articles if ticker.upper() in a['title'].upper() or (a['description'] and ticker.upper() in a['description'].upper())]
            by_ticker[ticker] = matches[:5] if matches else articles[:3]

        return Response({
            "articles": articles,
            "by_ticker": by_ticker,
            "totalResults": data.get('totalResults', 0)
        })
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['POST'])
def analyze_portfolio(request):
    if not GROQ_API_KEY:
        return Response({"error": "GROQ_API_KEY not set"}, status=500)

    holdings = request.data.get('holdings', [])
    news = request.data.get('news', {})
    prices = request.data.get('prices', {})

    if not holdings:
        return Response({"error": "holdings array is required"}, status=400)

    # Build Prompt
    holding_summaries = []
    for h in holdings:
        ticker = h.get('ticker')
        p = prices.get(ticker)
        curr_price = p.get('price') if p else h.get('avg_buy_price')
        day_change = p.get('changePercent', 0) if p else 0
        avg_buy = h.get('avg_buy_price', 0)
        pnl_pct = round(((curr_price - avg_buy) / avg_buy * 100), 2) if avg_buy > 0 else 0
        
        relevant_news = "\n".join([f"- {n['title']} ({n['source']})" for n in news.get(ticker, [])[:4]])
        
        summary = f"""
STOCK: {ticker} ({h.get('name')})
Sector: {h.get('sector')}
Avg Buy Price: ₹{avg_buy} | Current Price: ₹{curr_price}
Qty: {h.get('shares')} | P&L: {pnl_pct}% | Day Change: {day_change}%
Recent News:
{relevant_news if relevant_news else '- No specific news found'}"""
        holding_summaries.append(summary)

    holdings_block = "\n\n---\n".join(holding_summaries)
    prompt = f"""You are FinSight AI, an expert Indian equity analyst. Analyze the following user portfolio holdings and generate a morning brief for each stock.

PORTFOLIO DATA:
{holdings_block}

CURRENT DATE: {datetime.now().strftime('%d %b %Y')}

For EACH stock, generate a complete analysis. Return ONLY a valid JSON array (no markdown, no explanation) with this exact structure per item:

[
  {{
    "ticker": "RELIANCE",
    "name": "Reliance Industries",
    "currentPrice": 2685,
    "dayChange": 1.24,
    "verdict": "BUY",
    "summary": "2-3 sentence analysis of current state focusing on the news and fundamentals",
    "timeEcho": {{
      "date": "Month YYYY",
      "event": "Historical similar event for this stock",
      "outcome": "What happened to the stock price after that event",
      "priceMove": "+X.X% or -X.X%",
      "recoveryDays": 0
    }},
    "impact": "Positive",
    "impactReason": "One sentence explaining portfolio impact",
    "newsSources": [
      {{ "title": "Article title", "source": "Source name", "timeAgo": "Xh ago", "url": "#" }}
    ]
  }}
]

Rules:
- verdict MUST be exactly one of: BUY, HOLD, WATCH, CAUTION
- impact MUST be exactly one of: Positive, Negative, Neutral
- timeEcho must reference a real historical event for that specific Indian stock
- summary must be specific to the actual news and P&L data
- Return ONLY the JSON array. No explanation, no markdown fences."""

    try:
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {GROQ_API_KEY}'
        }
        payload = {
            'model': GROQ_MODEL,
            'messages': [
                {'role': 'system', 'content': 'You are FinSight AI. Respond with valid JSON only.'},
                {'role': 'user', 'content': prompt}
            ],
            'temperature': 0.3,
            'response_format': {'type': 'json_object'}
        }
        
        res = requests.post(GROQ_URL, headers=headers, json=payload, timeout=30)
        res_data = res.json()
        
        content = res_data['choices'][0]['message']['content']
        parsed = json.loads(content)
        
        # Flexibly handle different JSON shapes returned by AI
        briefs = []
        if isinstance(parsed, list):
            briefs = parsed
        elif isinstance(parsed, dict):
            # Check for common keys
            for key in ['briefs', 'briefCards', 'holdings', 'stocks']:
                if key in parsed and isinstance(parsed[key], list):
                    briefs = parsed[key]
                    break
            if not briefs:
                # Find first list value
                for v in parsed.values():
                    if isinstance(v, list):
                        briefs = v
                        break

        # Enrich
        enriched = []
        for b in briefs:
            ticker = b.get('ticker', '')
            p_data = prices.get(ticker)
            b['stockId'] = ticker.lower()
            if p_data:
                b['currentPrice'] = p_data.get('price', b.get('currentPrice'))
                b['dayChange'] = p_data.get('changePercent', b.get('dayChange'))
                b['sparkData'] = p_data.get('sparkData', [])
            else:
                b['sparkData'] = []
            enriched.append(b)

        return Response({"briefs": enriched})
    except Exception as e:
        return Response({"error": str(e)}, status=500)
