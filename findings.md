# Findings - Research & Discoveries

## Project Context

**Problem:** Organizations have large Selenium Java test suites (TestNG + Maven + POM) that need conversion to Playwright TypeScript.

**Solution:** Standalone web tool using LLM (via Groq API) for intelligent, context-aware conversion.

---

## Key Requirements

### Functional
1. Dual-pane Monaco Editor (Java input, TypeScript output)
2. Full scrolling support in both editors
3. Groq API key validation
4. Model selection dropdown
5. Context-aware conversion (POM, TestNG, Waits)
6. Copy/Download/Clear functionality
7. Pattern detection badges

### Technical
1. Frontend: HTML5 + CSS3 + Vanilla JS + Monaco Editor
2. Backend: Python Flask + Groq SDK
3. Deployment: Docker + Docker Compose
4. No IDE integration (standalone tool)

---

## Conversion Intelligence Requirements

### 1. Page Object Model (POM) Detection
- **Pattern:** `@FindBy` annotations
- **Conversion:** Constructor-based readonly locators
- **Example:**
  ```java
  @FindBy(id = "username") WebElement usernameField;
  ```
  Becomes:
  ```typescript
  readonly usernameField = this.page.locator('#username');
  ```

### 2. TestNG Annotation Mapping
- `@Test` → `test('name', async ({ page }) => {})`
- `@BeforeMethod` → `test.beforeEach()`
- `@AfterMethod` → `test.afterEach()`
- `@BeforeClass` → `test.beforeAll()`
- `@DataProvider` → Array iteration with test.describe

### 3. Auto-Wait Conversion
- **Remove:** WebDriverWait, ExpectedConditions, Thread.sleep
- **Reason:** Playwright has built-in auto-waiting
- **Exception:** Keep explicit timeouts only if business-critical

### 4. Locator Strategy
- `By.id("x")` → `locator('#x')`
- `By.className("x")` → `locator('.x')`
- `By.cssSelector("x")` → `locator('x')`
- `By.xpath("x")` → `locator('xpath=x')`
- Prefer semantic: `getByRole`, `getByText`, `getByLabel`

### 5. Assertion Mapping
- `Assert.assertEquals` → `expect().toBe()`
- `Assert.assertTrue(element.isDisplayed())` → `expect(element).toBeVisible()`
- `Assert.assertFalse` → `expect().not.toBe()`

---

## Technology Decisions

### Why Monaco Editor?
- Same editor as VS Code
- Built-in syntax highlighting
- Line numbers, code folding
- Lightweight (CDN)
- No framework dependencies

### Why Groq API?
- Fast inference (LPU architecture)
- Open-source models (Llama, Mixtral)
- Good for code generation
- User provides own API key

### Why Flask?
- Lightweight Python web framework
- Easy REST API creation
- Minimal dependencies
- Fast development

### Why Docker?
- Isolated deployment
- Enterprise security (on-premise)
- Easy distribution
- Consistent environment

---

## Constraints

1. **No IDE Integration:** Must be standalone web app
2. **No Data Persistence:** Code never stored on server
3. **API Key Security:** Client-side only (localStorage)
4. **Scrolling:** Both editors must support full scroll
5. **Model Selection:** User must be able to choose LLM

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| LLM hallucination | Incorrect conversion | Detailed system prompt with examples |
| API rate limits | Service unavailable | Client-side throttling, error messages |
| Large code files | Token limit exceeded | Warn user, suggest splitting |
| Complex POM patterns | Incomplete conversion | Add conversion notes/warnings |
| Network latency | Slow response | Loading indicators, timeout handling |

---

## Research Notes

### Similar Tools
- GitHub Copilot: General code conversion (not specialized)
- ChatGPT: Manual copy-paste (not integrated tool)
- Custom scripts: Regex-based (not intelligent)

### Groq Models Available
- `llama-3.1-70b-versatile` (Best for code)
- `llama-3.1-8b-instant` (Fast, less accurate)
- `mixtral-8x7b-32768` (Large context window)
- `gemma2-9b-it` (Lightweight)

### Monaco Editor Integration
- CDN: `https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0`
- Languages: Java, TypeScript
- Themes: vs-dark, vs-light

---

## Open Questions

1. ~~Should we support batch conversion?~~ → V2 feature
2. ~~Should we store conversion history?~~ → V2 feature
3. ~~How to handle multi-file projects?~~ → V2 feature
4. ~~Should we validate TypeScript output?~~ → No, trust LLM + user review

---

## Discoveries (Phase 1 - Updated)

### Confirmed Requirements
1. **No Download Feature:** Copy to clipboard only (no .ts file download)
2. **User API Keys Only:** No default/shared key in V1
3. **Conversion Feedback:** Must show confidence %, warnings, and explanations
4. **No Rate Limiting:** Client can make unlimited requests
5. **No Sample Code:** Users provide their own Selenium code
6. **Partial Conversion Handling:** Display percentage and warnings

### Test API Key Available
- Groq API Key provided for testing
- Will be used in Phase 2 (Link) for connectivity verification

### Future Enhancements (V2)
- Default/shared API key support
- Batch file conversion
- Conversion history
- File download functionality
