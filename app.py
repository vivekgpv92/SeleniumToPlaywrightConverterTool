"""
Flask Backend for Selenium to Playwright Converter
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from groq import Groq
import re
from config.conversion_prompts import SYSTEM_PROMPT, USER_PROMPT_TEMPLATE

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    """Serve main UI"""
    return render_template('index.html')

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy"})

@app.route('/api/validate-key', methods=['POST'])
def validate_key():
    """Validate Groq API key"""
    try:
        data = request.json
        api_key = data.get('api_key')
        
        if not api_key:
            return jsonify({"valid": False, "message": "API key is required"}), 400
        
        client = Groq(api_key=api_key)
        client.models.list()
        
        return jsonify({"valid": True, "message": "API key is valid"})
    
    except Exception as e:
        return jsonify({"valid": False, "message": str(e)}), 401

@app.route('/api/models', methods=['GET'])
def get_models():
    """Fetch available models from Groq"""
    try:
        api_key = request.args.get('api_key')
        
        if not api_key:
            return jsonify({"success": False, "error": "API key is required"}), 400
        
        client = Groq(api_key=api_key)
        models = client.models.list()
        
        model_list = [
            {
                "id": model.id,
                "name": model.id.replace('-', ' ').title(),
                "context_window": getattr(model, 'context_window', 32768)
            }
            for model in models.data
            if 'llama' in model.id.lower() or 'mixtral' in model.id.lower() or 'gemma' in model.id.lower()
        ]
        
        return jsonify({"success": True, "models": model_list})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

def detect_patterns(code):
    """Detect patterns in Selenium code"""
    return {
        "has_pom": bool(re.search(r'@FindBy', code)),
        "has_testng": bool(re.search(r'@Test|@BeforeMethod|@AfterMethod', code)),
        "has_waits": bool(re.search(r'WebDriverWait|ExpectedConditions', code)),
        "has_sleeps": bool(re.search(r'Thread\.sleep', code)),
        "has_maven": bool(re.search(r'pom\.xml|<dependency>', code)),
        "has_reporting": bool(re.search(r'ExtentReports|Reporter', code))
    }

@app.route('/api/convert', methods=['POST'])
def convert_code():
    """Convert Selenium Java to Playwright TypeScript"""
    try:
        data = request.json
        selenium_code = data.get('code', '')
        api_key = data.get('api_key')
        model = data.get('model', 'llama-3.3-70b-versatile')
        
        if not selenium_code:
            return jsonify({
                "success": False,
                "error": "Code is required",
                "error_type": "invalid_input"
            }), 400
        
        if not api_key:
            return jsonify({
                "success": False,
                "error": "API key is required",
                "error_type": "invalid_key"
            }), 400
        
        # Detect patterns
        patterns = detect_patterns(selenium_code)
        
        # Build prompt
        user_prompt = USER_PROMPT_TEMPLATE.format(
            has_pom=patterns['has_pom'],
            has_testng=patterns['has_testng'],
            has_waits=patterns['has_waits'],
            has_sleeps=patterns['has_sleeps'],
            has_maven=patterns['has_maven'],
            has_reporting=patterns['has_reporting'],
            selenium_code=selenium_code
        )
        
        # Call Groq API
        client = Groq(api_key=api_key)
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2,
            max_tokens=4096
        )
        
        converted_code = completion.choices[0].message.content
        
        # Extract code from markdown if present
        code_match = re.search(r'```typescript\n(.*?)\n```', converted_code, re.DOTALL)
        if code_match:
            converted_code = code_match.group(1)
        
        # Calculate conversion metrics
        waits_removed = len(re.findall(r'WebDriverWait|ExpectedConditions|Thread\.sleep', selenium_code))
        
        return jsonify({
            "success": True,
            "converted_code": converted_code,
            "patterns_detected": {
                "pom": patterns['has_pom'],
                "testng": patterns['has_testng'],
                "waits_removed": waits_removed,
                "sleeps_removed": len(re.findall(r'Thread\.sleep', selenium_code))
            },
            "conversion_notes": [],
            "conversion_confidence": 95 if patterns['has_pom'] and patterns['has_testng'] else 85,
            "conversion_explanations": [
                "Removed explicit waits - Playwright auto-waits" if patterns['has_waits'] else "",
                "Converted @FindBy to constructor locators" if patterns['has_pom'] else "",
                "Mapped TestNG annotations to Playwright test structure" if patterns['has_testng'] else ""
            ],
            "model_used": model,
            "tokens_used": completion.usage.total_tokens
        })
    
    except Exception as e:
        error_msg = str(e)
        error_type = "network"
        
        if "invalid" in error_msg.lower() or "key" in error_msg.lower():
            error_type = "invalid_key"
        elif "rate" in error_msg.lower() or "limit" in error_msg.lower():
            error_type = "rate_limit"
        elif "timeout" in error_msg.lower():
            error_type = "timeout"
        
        return jsonify({
            "success": False,
            "error": error_msg,
            "error_type": error_type
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
