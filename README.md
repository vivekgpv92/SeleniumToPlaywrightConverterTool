# Selenium to Playwright Converter Tool

A standalone web application that intelligently converts Selenium Java (TestNG + Maven + POM) test scripts to Playwright TypeScript using Groq API.

## Features

- ✅ Context-aware conversion (POM, TestNG, Auto-wait removal)
- ✅ Dual-pane Monaco Editor (VS Code editor)
- ✅ Full scrolling support
- ✅ Groq API key validation
- ✅ Model selection dropdown
- ✅ Pattern detection badges
- ✅ Conversion confidence display
- ✅ Copy to clipboard

## Prerequisites

- Python 3.11+
- Groq API Key (get from https://console.groq.com)

## Installation

### Option 1: Local Setup

1. Clone the repository
2. Install dependencies:
```bash
pip install -r requirements.txt
```
3. Run the application:
```bash
python app.py
```
4. Open browser: http://localhost:5000

### Option 2: Docker Deployment

1. Build and run with Docker Compose:
```bash
docker-compose up -d
```
2. Access at http://localhost:5000

3. Stop the application:
```bash
docker-compose down
```

4. Rebuild after changes:
```bash
docker-compose up -d --build
```

## Usage

1. Open browser: http://localhost:5000

2. Configure settings:
   - Click ⚙️ Settings
   - Enter Groq API key
   - Validate key
   - Select model (default: llama-3.3-70b-versatile)
   - Save settings

4. Convert code:
   - Paste Selenium Java code in left editor
   - Click 🔄 Convert
   - Review Playwright TypeScript in right editor
   - Click 📋 Copy to clipboard

## Conversion Examples

### Input (Selenium Java with POM):
```java
@FindBy(id = "username")
private WebElement usernameField;
```

### Output (Playwright TypeScript):
```typescript
readonly usernameField = this.page.locator('#username');
```

## Project Structure

```
selenium-playwright-converter/
├── app.py                    # Flask backend
├── requirements.txt          # Dependencies
├── config/
│   └── conversion_prompts.py # LLM prompts
├── static/
│   ├── css/main.css         # Styles
│   └── js/app.js            # Frontend logic
└── templates/
    └── index.html           # UI template
```

## License

MIT
