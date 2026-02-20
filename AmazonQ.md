# AmazonQ.md - Project Constitution

**Project:** Selenium to Playwright Converter Tool  
**Version:** 1.0  
**Last Updated:** Phase 0 - Initialization

---

## 🎯 Project Identity

**Name:** Selenium to Playwright Converter Tool  
**Purpose:** Standalone web application for intelligent conversion of Selenium Java (TestNG + Maven + POM) test scripts to Playwright TypeScript using Groq API.

**Core Principle:** Context-aware conversion, not simple syntax replacement.

---

## 🎯 Discovery Answers (Phase 1)

**North Star:** A standalone web tool where users paste Selenium Java code and instantly receive context-aware Playwright TypeScript code, with the ability to validate their Groq API key and select models.

**Integrations:**
- Groq API (user-provided keys only)
- No analytics, logging, or authentication
- Future: Default/shared key support (V2)

**Source of Truth:**
- Input: User pastes code in browser
- Output: Displayed in browser
- Settings: localStorage
- No server-side persistence

**Delivery Payload:**
- Primary: Display in right Monaco editor
- Secondary: Copy to clipboard
- No file download
- No batch conversion
- No conversion history

**Behavioral Rules:**
- Show conversion confidence/warnings
- Display partial conversion percentage
- Provide conversion explanations
- No rate limiting
- No pre-loaded sample code

---

## 📊 Data Schemas

### 1. API Request Schema

#### POST /api/convert

```json
{
  "code": "string (Selenium Java code)",
  "api_key": "string (Groq API key)",
  "model": "string (e.g., llama-3.1-70b-versatile)",
  "temperature": "number (0.0-1.0, default: 0.2)",
  "max_tokens": "number (default: 4096)",
  "patterns": {
    "has_pom": "boolean",
    "has_testng": "boolean",
    "has_waits": "boolean",
    "has_sleeps": "boolean",
    "has_maven": "boolean",
    "has_reporting": "boolean"
  }
}
```

#### POST /api/validate-key

```json
{
  "api_key": "string (Groq API key)"
}
```

#### GET /api/models

```
Query Params: ?api_key=string
```

---

### 2. API Response Schema

#### POST /api/convert - Success

```json
{
  "success": true,
  "converted_code": "string (Playwright TypeScript code)",
  "patterns_detected": {
    "pom": "boolean",
    "testng": "boolean",
    "waits_removed": "number",
    "sleeps_removed": "number"
  },
  "conversion_notes": [
    "string (warnings or manual review items)"
  ],
  "conversion_confidence": "number (0-100)",
  "conversion_explanations": [
    "string (why certain decisions were made)"
  ],
  "model_used": "string",
  "tokens_used": "number"
}
```

#### POST /api/convert - Error

```json
{
  "success": false,
  "error": "string (error message)",
  "error_type": "string (invalid_key|rate_limit|timeout|network|invalid_input)"
}
```

#### POST /api/validate-key - Success

```json
{
  "valid": true,
  "message": "API key is valid"
}
```

#### POST /api/validate-key - Error

```json
{
  "valid": false,
  "message": "Invalid API key"
}
```

#### GET /api/models - Success

```json
{
  "success": true,
  "models": [
    {
      "id": "llama-3.1-70b-versatile",
      "name": "Llama 3.1 70B",
      "context_window": 32768
    },
    {
      "id": "mixtral-8x7b-32768",
      "name": "Mixtral 8x7B",
      "context_window": 32768
    }
  ]
}
```

---

### 3. Frontend State Schema

```javascript
{
  settings: {
    apiKey: "string | null",
    selectedModel: "string",
    temperature: "number",
    maxTokens: "number"
  },
  editors: {
    input: "MonacoEditor instance",
    output: "MonacoEditor instance"
  },
  state: {
    isConverting: "boolean",
    lastConversion: "timestamp | null",
    detectedPatterns: "object | null"
  }
}
```

---

## 🏛️ Architectural Invariants

### Layer 1: Frontend (UI)
- **Technology:** HTML5 + CSS3 + Vanilla JavaScript
- **Editor:** Monaco Editor (CDN)
- **State Management:** Plain JavaScript objects
- **Storage:** localStorage for settings only

**Rules:**
1. No frameworks (React, Vue, Angular)
2. API key NEVER sent to server logs
3. All API calls use fetch with error handling
4. Loading states for all async operations

### Layer 2: Backend (API)
- **Technology:** Python Flask
- **Dependencies:** flask, groq, python-dotenv, flask-cors
- **Server:** Gunicorn (production)

**Rules:**
1. Stateless API (no session storage)
2. No code persistence (never save user code)
3. API key validation before conversion
4. Rate limiting on client side
5. Timeout handling (120 seconds max)

### Layer 3: LLM Integration
- **Provider:** Groq API
- **Models:** Llama 3.1, Mixtral, Gemma2
- **Prompt:** System + User prompt pattern

**Rules:**
1. System prompt defines conversion rules
2. User prompt includes code + detected patterns
3. Temperature: 0.2 (deterministic)
4. Max tokens: 4096 (adjustable)
5. Error handling for all API failures

---

## 🎭 Behavioral Rules

### Conversion Logic

1. **POM Detection:**
   - IF code contains `@FindBy` → Convert to constructor locators
   - Maintain class structure
   - Use `readonly` for locators

2. **TestNG Mapping:**
   - `@Test` → `test('name', async ({ page }) => {})`
   - `@BeforeMethod` → `test.beforeEach()`
   - `@AfterMethod` → `test.afterEach()`
   - `@BeforeClass` → `test.beforeAll()`

3. **Wait Removal:**
   - Remove ALL `WebDriverWait`
   - Remove ALL `ExpectedConditions`
   - Remove ALL `Thread.sleep()`
   - Trust Playwright auto-waiting

4. **Locator Strategy:**
   - Prefer semantic locators when possible
   - Convert By.* to locator() syntax
   - Maintain selector accuracy

5. **Assertion Mapping:**
   - Use Playwright web-first assertions
   - Convert Assert.* to expect().*

### UI Behavior

1. **Settings Modal:**
   - Validate API key before saving
   - Show validation status (✅ Valid | ❌ Invalid)
   - Persist to localStorage

2. **Conversion Flow:**
   - Disable "Convert" button during processing
   - Show loading indicator with status
   - Display pattern detection badges
   - Enable copy/download only after success

3. **Error Handling:**
   - Show user-friendly error messages
   - Provide actionable next steps
   - Never expose technical stack traces

4. **Editor Behavior:**
   - Auto-detect language (Java/TypeScript)
   - Enable full scrolling
   - Preserve user input on error
   - Clear output on new conversion

---

## 🔒 Security Rules

1. **API Key Handling:**
   - Store in localStorage only
   - Never log to console
   - Never send to server logs
   - Clear on logout/settings reset

2. **Input Validation:**
   - Sanitize code input (remove null bytes)
   - Limit input size (100KB max)
   - Validate JSON payloads

3. **Network Security:**
   - Use HTTPS in production
   - CORS enabled for specific origins
   - Rate limiting (1 request per 5 seconds)

4. **Docker Security:**
   - Non-root user in container
   - No secrets in image
   - Environment variables for config
   - Network isolation

---

## 📂 File Structure (Immutable)

```
selenium-playwright-converter/
├── AmazonQ.md                      # THIS FILE (Constitution)
├── task_plan.md                    # Phases & checklists
├── findings.md                     # Research & discoveries
├── progress.md                     # Session logs
├── app.py                          # Flask backend
├── requirements.txt                # Python deps
├── Dockerfile                      # Container
├── docker-compose.yml              # Orchestration
├── .env.example                    # Template
├── .gitignore                      # Exclude secrets
├── README.md                       # User guide
│
├── config/
│   └── conversion_prompts.py      # LLM prompts
│
├── static/
│   ├── css/
│   │   └── main.css               # Styles
│   ├── js/
│   │   ├── app.js                 # Main logic
│   │   └── monaco-config.js       # Editor setup
│   └── favicon.ico
│
├── templates/
│   └── index.html                 # UI
│
├── architecture/                   # SOPs (Phase 3)
└── tools/                          # Scripts (Phase 3)
```

---

## 🚫 Do Not Rules

1. **DO NOT** write code in `tools/` until Discovery Questions answered
2. **DO NOT** modify this file without updating version
3. **DO NOT** store user code on server
4. **DO NOT** log API keys anywhere
5. **DO NOT** use frameworks (keep it vanilla)
6. **DO NOT** integrate with IDE (standalone only)
7. **DO NOT** proceed to next phase without completing current phase
8. **DO NOT** guess at business logic (ask user)

---

## ✅ Definition of Done (Project Level)

The project is complete when:

1. ✅ User can paste Selenium code and get Playwright output
2. ✅ Both editors support full scrolling
3. ✅ API key validation works
4. ✅ Model dropdown populated from Groq API
5. ✅ POM @FindBy converts to constructor locators
6. ✅ TestNG annotations convert to Playwright structure
7. ✅ WebDriverWait/Thread.sleep removed
8. ✅ Pattern detection badges display
9. ✅ Copy/clear functions work
10. ✅ Conversion confidence displayed
11. ✅ Conversion explanations shown
12. ✅ Docker deployment successful
13. ✅ Tool runs standalone (no IDE)
14. ✅ Conversion accuracy >85%
15. ✅ Documentation complete

---

## 📝 Change Log

| Version | Date | Changes | Phase |
|---------|------|---------|-------|
| 1.0 | 2024 | Initial constitution created | Phase 0 |

---

**This document is LAW. All code must conform to these schemas and rules.**
