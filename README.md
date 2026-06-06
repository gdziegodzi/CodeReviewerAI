# CodeReview AI — Asystent Testera Oprogramowania

Aplikacja webowa wspierająca testera oprogramowania poprzez automatyczną recenzję kodu przy użyciu lokalnego modelu językowego (Ollama + Gemma 3:4b).

## Funkcje

- Analiza kodu pod kątem błędów i dobrych praktyk
- Ocena kodu w skali 1–10
- Wykrywanie problemów (critical / warning / info)
- Sugestie poprawek z porównaniem PRZED/PO
- Obsługa 10 języków programowania
- Działa w pełni lokalnie — bez klucza API, bez limitów

## Wymagania

- Python 3.10+
- [Ollama](https://ollama.com) z pobranym modelem `gemma3:4b`

## Uruchomienie

### 1. Pobierz model (jednorazowo)

```bash
ollama pull gemma3:4b
```

### 2. Zainstaluj zależności Python

```bash
pip install -r requirements.txt
```

### 3. Uruchom Ollama

Ollama na Windowsie zazwyczaj startuje automatycznie. Jeśli nie — uruchom ręcznie:

```bash
ollama serve
```

### 4. Uruchom serwer Flask

```bash
python app.py
```

### 5. Otwórz aplikację

http://localhost:5000

## Struktura projektu

```
code-reviewer/
├── app.py              # Backend Flask + integracja z Ollama
├── requirements.txt    # Zależności Python
├── templates/
│   └── index.html      # Szablon HTML
└── static/
    ├── css/style.css   # Style
    └── js/main.js      # Logika frontendu
```

## Technologie

- **Backend**: Python 3.10+, Flask
- **AI**: Gemma 3:4b via Ollama (lokalny model językowy)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Czcionki**: JetBrains Mono, Syne (Google Fonts)
