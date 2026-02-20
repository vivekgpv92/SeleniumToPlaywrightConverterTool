# Task Plan - Selenium to Playwright Converter Tool

## Project Goal
Build a standalone web application that converts Selenium Java (TestNG + Maven + POM) test scripts to Playwright TypeScript using Groq API with intelligent pattern recognition.

---

## Phase Checklist

### ✅ Phase 0: Initialization
- [x] Create task_plan.md
- [x] Create findings.md
- [x] Create progress.md
- [x] Create AmazonQ.md (Project Constitution)

### ✅ Phase 1: Blueprint (Discovery)
- [x] Answer 5 Discovery Questions
- [x] Define Data Schema in AmazonQ.md
- [x] Update findings with confirmed requirements
- [x] Approve blueprint before coding

### ✅ Phase 2: Link (Connectivity)
- [x] Test Groq API connection
- [x] Create handshake script
- [x] Validate API key
- [x] Fetch available models

### ✅ Phase 3: Architect (Build)
- [x] Create Flask backend (app.py)
- [x] Build conversion prompts (config/conversion_prompts.py)
- [x] Create HTML UI with Monaco Editor
- [x] Implement JavaScript logic (app.js)
- [x] Style UI (main.css)
- [x] Test end-to-end conversion

### ✅ Phase 4: Stylize (UI/UX)
- [x] Polish split-pane layout
- [x] Add pattern detection badges
- [x] Implement settings modal
- [x] Add copy/clear buttons
- [x] Test responsive design

### ✅ Phase 5: Trigger (Deployment)
- [x] Create Dockerfile
- [x] Create docker-compose.yml
- [x] Create .env.example
- [x] Update README with deployment instructions
- [x] Finalize documentation

---

## Success Criteria

1. User can paste Selenium Java code and get Playwright TypeScript output
2. Both editors support full scrolling
3. API key validation works
4. Model dropdown populated from Groq API
5. POM @FindBy converts to constructor locators
6. TestNG annotations convert to Playwright test structure
7. WebDriverWait/Thread.sleep removed intelligently
8. Tool runs standalone via Docker
9. Conversion accuracy >85%

---

## Timeline Estimate
- Phase 0-1: 1 day
- Phase 2: 0.5 day
- Phase 3: 2 days
- Phase 4: 1 day
- Phase 5: 0.5 day

**Total: 5 days**
