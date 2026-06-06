import json
import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "gemma3:4b"

SYSTEM_PROMPT = """Jestem ekspertem od jakości oprogramowania i recenzji kodu. Analizuję fragmenty kodu pod kątem:
- Typowych błędów programistycznych i potencjalnych bugów
- Naruszeń dobrych praktyk (SOLID, DRY, KISS, YAGNI)
- Problemów z czytelnością i maintainability
- Potencjalnych problemów z wydajnością i bezpieczeństwem
- Brakujących obsługi błędów i edge cases

Odpowiadam precyzyjnie, zwięźle i profesjonalnie. Strukturyzuję odpowiedź w sekcje.
Zawsze podaję konkretne sugestie poprawek z przykładami kodu gdy to możliwe.
Oceniam kod w skali 1-10 i daję krótkie podsumowanie."""

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/review", methods=["POST"])
def review():
    data = request.get_json()
    code = data.get("code", "").strip()
    language = data.get("language", "auto")

    if not code:
        return jsonify({"error": "Brak kodu do analizy"}), 400

    if len(code) > 10000:
        return jsonify({"error": "Kod jest zbyt długi (max 10000 znaków)"}), 400

    lang_hint = f"Język: {language}. " if language != "auto" else ""

    prompt = f"""{lang_hint}Przeprowadź szczegółową recenzję poniższego kodu.

Odpowiedz TYLKO w formacie JSON (bez markdown, bez ```json), dokładnie tak:
{{
  "score": <liczba 1-10>,
  "summary": "<krótkie podsumowanie 1-2 zdania>",
  "issues": [
    {{"severity": "critical|warning|info", "title": "...", "description": "...", "line_hint": "..."}}
  ],
  "positives": ["...", "..."],
  "suggestions": [
    {{"title": "...", "before": "...", "after": "..."}}
  ]
}}

Kod do analizy:
```
{code}
```"""

    try:
        payload = {
            "model": OLLAMA_MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": prompt}
            ],
            "stream": False,
            "options": {"temperature": 0.2}
        }
        resp = requests.post(OLLAMA_URL, json=payload, timeout=120)
        resp.raise_for_status()
        text = resp.json()["message"]["content"].strip()

        # strip possible markdown fences
        if text.startswith("```"):
            text = text.split("\n", 1)[1]
            text = text.rsplit("```", 1)[0]

        result = json.loads(text)
        return jsonify(result)

    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Nie można połączyć się z Ollama. Upewnij się że działa: ollama serve"}), 500
    except json.JSONDecodeError:
        return jsonify({"error": "Błąd parsowania odpowiedzi AI", "raw": text}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
