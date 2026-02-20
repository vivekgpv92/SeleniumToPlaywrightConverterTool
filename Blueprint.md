# Blueprint - Selenium to Playwright Converter Tool

**Role:** Automation Architect with 15 Years Experience  
**Version:** 1.0  
**Date:** 2024

---

## 🎯 Project Overview

A standalone web application that intelligently converts Selenium Java (TestNG + Maven + POM) test scripts to Playwright TypeScript with context-aware pattern recognition, deployed via Docker for enterprise security.

---

## 🏗️ System Architecture

### Technology Stack

**Frontend:**
- HTML5 + CSS3 (Responsive split-pane layout)
- Vanilla JavaScript (Zero framework dependencies)
- Monaco Editor v0.45.0 (VS Code editor via CDN)

**Backend:**
- Python 3.11 + Flask 3.0
- Groq SDK 0.4.2 (LLM integration)
- Gunicorn (Production server)

**Deployment:**
- Docker + Docker Compose
- Isolated container environment

---

## 📁 Project Structure

```
selenium-playwright-converter/
├── app.py                          # Flask server + REST API
├── requirements.txt                # Python dependencies
├── Dockerfile                      # Container definition
├── docker-compose.yml              # Orchestration
├── .env.example                    # Environment template
├── .gitignore                      # Exclude secrets
│
├── config/
│   └── conversion_prompts.py      # LLM system prompts
│
├── static/
│   ├── css/
│   │   └── main.css               # UI styling
│   ├── js/
│   │   ├── app.js                 # Main application logic
│   │   └── monaco-config.js       # Editor configuration
│   └── favicon.ico
│
├── templates/
│   └── index.html                 # Single-page UI
│
└── README.md                       # Setup & usage guide
```

---

## 🎨 UI Design

### Visual Layout

```
┌────────────────────────────────────────────────────────────────┐
│  🔄 Selenium → Playwright Converter              [⚙️ Settings] │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────────────┬─────────────────────────┐       │
│  │ INPUT (Selenium Java)   │ OUTPUT (Playwright TS)  │       │
│  ├─────────────────────────┼─────────────────────────┤       │
│  │                         │                         │       │
│  │  [Monaco Editor]        │  [Monaco Editor]        │       │
│  │  - Line numbers         │  - Line numbers         │       │
│  │  - Syntax highlight     │  - Syntax highlight     │       │
│  │  - Full scroll ✓        │  - Full scroll ✓        │       │
│  │  - Java theme           │  - TypeScript theme     │       │
│  │                         │                         │       │
│  │                         │                         │       │
│  └─────────────────────────┴─────────────────────────┘       │
│                                                                │
│  ┌──────────────────────────────────────────────────┐        │
│  │  [🔄 Convert]  [📋 Copy]  [🗑️ Clear]            │        │
│  └──────────────────────────────────────────────────┘        │
│                                                                │
│  Status: Ready | Converting... | Success | Error              │
│  Confidence: 95% | Warnings: 2 | Explanations: View Details  │
│  Detected: POM ✓ | TestNG ✓ | Waits ✓ | Maven ✓              │
└────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────┐
│  ⚙️ Settings Modal                  │
├─────────────────────────────────────┤
│  Groq API Key:                      │
│  [_____________________________]    │
│  [Validate Key]  Status: ⚪         │
│                                     │
│  Select Model:                      │
│  [▼ llama-3.1-70b-versatile    ]   │
│      llama-3.1-8b-instant          │
│      mixtral-8x7b-32768            │
│      gemma2-9b-it                  │
│                                     │
│  Temperature: [0.2] ━━●────── 1.0  │
│  Max Tokens: [4096]                │
│                                     │
│  [Save Settings]  [Cancel]         │
└─────────────────────────────────────┘
```

---

## 🔧 Core Components

### 1. Backend API (app.py)

**Endpoints:**

```python
GET  /                          # Serve main UI
POST /api/convert               # Convert Selenium → Playwright
POST /api/validate-key          # Validate Groq API key
GET  /api/models                # Fetch available models from Groq
GET  /api/health                # Health check
```

**Key Functions:**

```python
validate_groq_key(api_key: str) -> dict
get_available_models(api_key: str) -> list
detect_patterns(code: str) -> dict
convert_code(code: str, api_key: str, model: str, patterns: dict) -> dict
```

---

### 2. Frontend Logic (app.js)

**Core Functions:**

```javascript
// Editor Management
initializeMonacoEditors()
setupEditorScrolling()

// API Integration
validateApiKey(apiKey)
fetchAvailableModels(apiKey)
convertCode(seleniumCode, apiKey, model, patterns)

// UI Interactions
openSettingsModal()
saveSettings()
copyToClipboard()
clearEditors()

// Pattern Detection
detectCodePatterns(code)
displayDetectionBadges(patterns)

// Conversion Feedback
displayConversionConfidence(percentage)
displayConversionWarnings(warnings)
displayConversionExplanations(explanations)
```

---

### 3. Conversion Prompts (config/conversion_prompts.py)

**System Prompt:**

```python
SYSTEM_PROMPT = """You are an expert test automation architect with 15 years of experience 
specializing in converting Selenium Java (TestNG + Maven + POM) to Playwright TypeScript.

CRITICAL CONVERSION RULES:

1. PAGE OBJECT MODEL (POM):
   - Detect @FindBy annotations
   - Convert to constructor-based readonly locators
   - Maintain class structure and encapsulation
   
   Example:
   Selenium: @FindBy(id = "username") WebElement usernameField;
   Playwright: readonly usernameField = this.page.locator('#username');

2. TESTNG ANNOTATIONS:
   - @Test → test('testName', async ({ page }) => {})
   - @BeforeMethod → test.beforeEach(async ({ page }) => {})
   - @AfterMethod → test.afterEach(async ({ page }) => {})
   - @BeforeClass → test.beforeAll(async ({ browser }) => {})
   - @DataProvider → Use test.describe with array iteration

3. AUTO-WAIT CONVERSION:
   - Remove ALL WebDriverWait instances
   - Remove ALL ExpectedConditions
   - Remove ALL Thread.sleep()
   - Trust Playwright's built-in auto-waiting
   - Only add explicit timeout if business-critical

4. ASSERTIONS:
   - Assert.assertEquals → expect().toBe()
   - Assert.assertTrue(element.isDisplayed()) → expect(element).toBeVisible()
   - Assert.assertFalse → expect().not.toBe()

5. LOCATOR STRATEGY:
   - By.id("x") → locator('#x')
   - By.className("x") → locator('.x')
   - By.cssSelector("x") → locator('x')
   - By.xpath("x") → locator('xpath=x')
   - Prefer getByRole, getByText, getByLabel when semantic

6. MAVEN/BUILD TOOL:
   - Ignore pom.xml dependencies
   - Generate package.json reference in comments
   - Include playwright.config.ts reference

7. REPORTING:
   - ExtentReports → Playwright HTML Reporter
   - Add comment about built-in reporting

8. PRESERVE:
   - Business logic and test intent
   - Method names and structure
   - Comments and documentation
   - Error messages

OUTPUT FORMAT:
- Clean TypeScript code only
- Proper imports at top
- Type annotations
- Async/await throughout
- No explanatory text outside code
"""

USER_PROMPT_TEMPLATE = """
Convert the following Selenium Java code to Playwright TypeScript.

DETECTED PATTERNS:
- Page Object Model: {has_pom}
- TestNG Annotations: {has_testng}
- WebDriverWait: {has_waits}
- Thread.sleep: {has_sleeps}
- Maven Project: {has_maven}
- Reporting: {has_reporting}

INPUT CODE:
```java
{selenium_code}
```

Generate complete Playwright TypeScript code with proper structure.
"""
```

---

## 🔄 Conversion Flow

```
User pastes Selenium code
         ↓
Frontend detects patterns
  - Scan for @FindBy (POM)
  - Scan for @Test (TestNG)
  - Scan for WebDriverWait
  - Scan for Thread.sleep
  - Scan for pom.xml references
         ↓
Display detection badges
         ↓
User clicks "Convert"
         ↓
Validate API key exists
         ↓
POST /api/convert
  {
    code: "...",
    api_key: "...",
    model: "llama-3.1-70b-versatile",
    patterns: {...}
  }
         ↓
Backend constructs context-aware prompt
         ↓
Call Groq API with system + user prompt
         ↓
LLM performs intelligent conversion
         ↓
Parse response (extract code block)
         ↓
Return TypeScript code
         ↓
Frontend displays in right editor
         ↓
User reviews, copies, or downloads
```

---

## 📝 Conversion Examples

### Example 1: TestNG Test with POM

**Input (Selenium Java):**
```java
public class LoginTest {
    WebDriver driver;
    LoginPage loginPage;
    
    @BeforeMethod
    public void setup() {
        driver = new ChromeDriver();
        loginPage = new LoginPage(driver);
    }
    
    @Test
    public void testValidLogin() {
        driver.get("https://example.com");
        loginPage.login("user@test.com", "password123");
        
        WebDriverWait wait = new WebDriverWait(driver, 10);
        WebElement dashboard = wait.until(
            ExpectedConditions.visibilityOfElementLocated(By.id("dashboard"))
        );
        
        Assert.assertTrue(dashboard.isDisplayed());
    }
    
    @AfterMethod
    public void teardown() {
        driver.quit();
    }
}
```

**Output (Playwright TypeScript):**
```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

test.describe('LoginTest', () => {
    let loginPage: LoginPage;
    
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
    });
    
    test('testValidLogin', async ({ page }) => {
        await page.goto('https://example.com');
        await loginPage.login('user@test.com', 'password123');
        
        // Playwright auto-waits - no explicit wait needed
        const dashboard = page.locator('#dashboard');
        await expect(dashboard).toBeVisible();
    });
});
```

### Example 2: Page Object Model

**Input (Selenium Java):**
```java
public class LoginPage {
    private WebDriver driver;
    
    @FindBy(id = "email")
    private WebElement emailField;
    
    @FindBy(id = "password")
    private WebElement passwordField;
    
    @FindBy(css = "button[type='submit']")
    private WebElement submitButton;
    
    public LoginPage(WebDriver driver) {
        this.driver = driver;
        PageFactory.initElements(driver, this);
    }
    
    public void login(String email, String password) {
        emailField.sendKeys(email);
        passwordField.sendKeys(password);
        submitButton.click();
    }
}
```

**Output (Playwright TypeScript):**
```typescript
import { Page, Locator } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly emailField: Locator;
    readonly passwordField: Locator;
    readonly submitButton: Locator;
    
    constructor(page: Page) {
        this.page = page;
        this.emailField = page.locator('#email');
        this.passwordField = page.locator('#password');
        this.submitButton = page.locator('button[type="submit"]');
    }
    
    async login(email: string, password: string): Promise<void> {
        await this.emailField.fill(email);
        await this.passwordField.fill(password);
        await this.submitButton.click();
    }
}
```

---

## 🚀 Implementation Phases

### Phase 1: Foundation
- Create project structure
- Set up Flask app with basic routes
- Create HTML template with Monaco Editor CDN
- Test Groq API connection
- Implement /api/validate-key endpoint

### Phase 2: Core Conversion
- Build conversion_prompts.py with system prompt
- Implement /api/convert endpoint
- Add pattern detection logic
- Test with sample POM + TestNG code
- Refine prompts based on output quality

### Phase 3: UI Polish
- Style with modern CSS (split-pane layout)
- Implement settings modal
- Add model dropdown (fetch from Groq)
- Add copy/download/clear buttons
- Display pattern detection badges
- Add loading states and error handling

### Phase 4: Deployment
- Create Dockerfile
- Create docker-compose.yml
- Test containerized deployment
- Add README with setup instructions
- Security audit (API key handling)

---

## 🎯 Key Features

### Must-Have (MVP)
✅ Split-pane Monaco editors (Java/TypeScript)
✅ Full scrolling in both editors
✅ Groq API key validation
✅ Model selection dropdown (populated from Groq API)
✅ Context-aware conversion (POM, TestNG, Waits)
✅ Copy to clipboard
✅ Pattern detection badges
✅ Conversion confidence display
✅ Conversion warnings display
✅ Conversion explanations display
✅ Docker deployment

### Nice-to-Have (V2)
🔲 Default/shared API key support
🔲 Download as .ts file
🔲 Batch file conversion
🔲 Conversion history
🔲 Side-by-side diff view
🔲 Custom prompt templates

---

## 🔐 Configuration

### Environment Variables (.env)

```bash
FLASK_ENV=production
FLASK_PORT=5000
FLASK_HOST=0.0.0.0

# LLM Settings
DEFAULT_MODEL=llama-3.1-70b-versatile
DEFAULT_TEMPERATURE=0.2
DEFAULT_MAX_TOKENS=4096
```

### Settings Storage

- API Key: Browser localStorage (client-side only)
- Model Selection: localStorage
- Temperature: localStorage
- Never send API key to server logs

---

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "app:app"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  converter:
    build: .
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
    volumes:
      - ./logs:/app/logs
    restart: unless-stopped
```

---

## 📚 Dependencies

### requirements.txt

```
flask==3.0.0
gunicorn==21.2.0
python-dotenv==1.0.0
groq==0.4.2
flask-cors==4.0.0
```

### Frontend (CDN)

```html
<!-- Monaco Editor -->
<script src="https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js"></script>
```

---

## 🛡️ Error Handling

| Error | Message | Action |
|-------|---------|--------|
| Invalid API Key | "Invalid Groq API key. Please check settings." | Show settings modal |
| Rate Limit | "Rate limit exceeded. Wait 60 seconds." | Disable convert button with countdown |
| Network Error | "Connection failed. Check internet." | Retry button |
| Empty Input | "Please enter Selenium code." | Highlight input editor |
| LLM Timeout | "Conversion timeout. Try smaller code." | Suggest splitting |
| Model Unavailable | "Selected model unavailable. Choose another." | Refresh model list |

---

## 📊 Success Metrics

- **POM Conversion Accuracy**: >90%
- **TestNG Annotation Mapping**: >95%
- **Wait Removal Success**: >95%
- **Response Time**: <15 seconds
- **User Satisfaction**: Minimal manual fixes

---

## 🔒 Security Checklist

- [ ] API keys stored client-side only (localStorage)
- [ ] No API keys in server logs
- [ ] Input sanitization before API calls
- [ ] Rate limiting (client-side: 1 req/5sec)
- [ ] HTTPS in production (nginx reverse proxy)
- [ ] No code persistence on server
- [ ] Docker network isolation
- [ ] Environment variables for secrets

---

## 📖 User Guide

### Setup

1. **Get Groq API Key**
   - Visit https://console.groq.com
   - Create account and generate API key

2. **Run Tool**
   ```bash
   docker-compose up -d
   ```
   Access at http://localhost:5000

3. **Configure**
   - Click ⚙️ Settings
   - Paste API key
   - Click "Validate Key"
   - Select model from dropdown
   - Save settings

### Usage

1. Paste Selenium Java code (POM/Test) in left editor
2. Tool auto-detects patterns (POM ✓, TestNG ✓, etc.)
3. Click "🔄 Convert"
4. Wait 5-15 seconds
5. Review Playwright TypeScript in right editor
6. Click "📋 Copy"

---

## ✅ Definition of Done

- ✅ User can paste Selenium code and get Playwright output
- ✅ Both editors support full scrolling
- ✅ API key validation works
- ✅ Model dropdown populated from Groq API
- ✅ POM @FindBy → constructor locators
- ✅ TestNG annotations → Playwright test structure
- ✅ WebDriverWait/Thread.sleep removed
- ✅ Pattern detection badges display
- ✅ Copy function works
- ✅ Conversion confidence displayed
- ✅ Conversion warnings shown
- ✅ Conversion explanations provided
- ✅ Docker deployment successful
- ✅ Tool runs standalone (no IDE)
- ✅ Documentation complete

---

**Blueprint Version**: 1.0  
**Architect**: 15-Year Automation Expert  
**Status**: Ready for Phase 1 Implementation
