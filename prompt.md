# Project Prompt

## Original User Request

**Role:** You are an automation architect with 15 yrs experience.

---

## Instructions

- You need to create a selenium to Playwright converter tool.
- **Zero-Context vs. Full-Context:** Simply swapping driver.findElement for page.locator isn't enough. The prompt I've included instructs the LLM to look for Page Object Models (POM). If the LLM sees a Selenium class with @FindBy annotations, it will attempt to convert it into a Playwright class with constructor-based locators.
- **Auto-Wait Mapping:** Selenium relies on WebDriverWait. Playwright has built-in waiting. The LLM is instructed to remove explicit Thread.sleep and ExpectedConditions in favor of Playwright's more stable auto-waiting mechanism.
- **Standalone Deployment:** This tool can be wrapped in a Docker container and deployed on a local server, ensuring your test scripts never leave the company's controlled environment (beyond the API call).

---

## Context

We have lot of selenium test scripts and user needs to convert selenium script in Java to playwright script in typescript. This tool will help user in that activity. The selenium script will be a page object model with test ng annotations and xml. It will use extent or any other reporting mechanism. Maven is used as build tool.

---

## Expectations

- You have to create a tool with a nice user friendly UI. The UI will have two sections side by side where user will enter selenium java script on left side and can view the converted playwright typescript code on right side. An open source LLM will help in this conversion from selenium to Playwright. In both the windows user must be able to scroll till the end to view the fullcode.
- The user will connect to this llm using groq api key. User must also be able to select the LLM from dropdown.

---

## Output

A running tool with a nice user friend UI which takes selenium script from user as input and convers it into and shows playwright code in typescript as output. User is also able to enter the groq api key and validate it and also select the LLM avalaible from dropdown

---

## Constraints

Do Not integrate this tool with any IDE. It must be a stand alone tool.

---

## Key Requirements Summary

1. ✅ Standalone web application (no IDE integration)
2. ✅ Split-pane UI (Selenium Java input | Playwright TypeScript output)
3. ✅ Full scrolling in both editor panes
4. ✅ Groq API key input and validation
5. ✅ LLM model selection dropdown
6. ✅ Context-aware conversion (POM detection with @FindBy)
7. ✅ Auto-wait removal (WebDriverWait, Thread.sleep, ExpectedConditions)
8. ✅ TestNG annotations conversion
9. ✅ Maven/Extent reporting awareness
10. ✅ Docker deployment for enterprise security
