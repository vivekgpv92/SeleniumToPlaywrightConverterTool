// Global variables
let inputEditor, outputEditor;
let settings = {
    apiKey: localStorage.getItem('groq_api_key') || '',
    selectedModel: localStorage.getItem('selected_model') || 'llama-3.3-70b-versatile'
};

// Initialize Monaco Editor
require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' } });

require(['vs/editor/editor.main'], function () {
    inputEditor = monaco.editor.create(document.getElementById('inputEditor'), {
        value: '',
        language: 'java',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: true
    });

    outputEditor = monaco.editor.create(document.getElementById('outputEditor'), {
        value: '',
        language: 'typescript',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        readOnly: true,
        scrollBeyondLastLine: true
    });
});

// Settings Modal
const modal = document.getElementById('settingsModal');
const settingsBtn = document.getElementById('settingsBtn');
const closeBtn = document.getElementsByClassName('close')[0];

settingsBtn.onclick = () => {
    modal.style.display = 'block';
    document.getElementById('apiKeyInput').value = settings.apiKey;
    document.getElementById('modelSelect').value = settings.selectedModel;
    if (settings.apiKey) {
        fetchModels();
    }
};

closeBtn.onclick = () => modal.style.display = 'none';
window.onclick = (event) => {
    if (event.target == modal) modal.style.display = 'none';
};

// Validate API Key
document.getElementById('validateKeyBtn').onclick = async () => {
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    const keyStatus = document.getElementById('keyStatus');
    
    if (!apiKey) {
        keyStatus.textContent = '❌ API key required';
        keyStatus.className = 'status-error';
        return;
    }
    
    try {
        const response = await fetch('/api/validate-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: apiKey })
        });
        
        const data = await response.json();
        
        if (data.valid) {
            keyStatus.textContent = '✅ Valid';
            keyStatus.className = 'status-success';
            fetchModels();
        } else {
            keyStatus.textContent = '❌ Invalid';
            keyStatus.className = 'status-error';
        }
    } catch (error) {
        keyStatus.textContent = '❌ Error: ' + error.message;
        keyStatus.className = 'status-error';
    }
};

// Fetch Available Models
async function fetchModels() {
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    
    try {
        const response = await fetch(`/api/models?api_key=${encodeURIComponent(apiKey)}`);
        const data = await response.json();
        
        if (data.success) {
            const modelSelect = document.getElementById('modelSelect');
            modelSelect.innerHTML = '';
            
            data.models.forEach(model => {
                const option = document.createElement('option');
                option.value = model.id;
                option.textContent = model.name;
                modelSelect.appendChild(option);
            });
            
            modelSelect.value = settings.selectedModel;
        }
    } catch (error) {
        console.error('Error fetching models:', error);
    }
}

// Save Settings
document.getElementById('saveSettingsBtn').onclick = () => {
    settings.apiKey = document.getElementById('apiKeyInput').value.trim();
    settings.selectedModel = document.getElementById('modelSelect').value;
    
    localStorage.setItem('groq_api_key', settings.apiKey);
    localStorage.setItem('selected_model', settings.selectedModel);
    
    modal.style.display = 'none';
    updateStatus('Settings saved');
};

// Detect Patterns
function detectPatterns(code) {
    const patterns = {
        pom: /@FindBy/.test(code),
        testng: /@Test|@BeforeMethod|@AfterMethod/.test(code),
        waits: /WebDriverWait|ExpectedConditions/.test(code),
        maven: /pom\.xml|<dependency>/.test(code)
    };
    
    const badges = document.getElementById('detectionBadges');
    badges.innerHTML = '';
    
    if (patterns.pom) badges.innerHTML += '<span class="badge">POM ✓</span>';
    if (patterns.testng) badges.innerHTML += '<span class="badge">TestNG ✓</span>';
    if (patterns.waits) badges.innerHTML += '<span class="badge">Waits ✓</span>';
    if (patterns.maven) badges.innerHTML += '<span class="badge">Maven ✓</span>';
    
    return patterns;
}

// Convert Code
document.getElementById('convertBtn').onclick = async () => {
    const code = inputEditor.getValue();
    
    if (!code.trim()) {
        updateStatus('❌ Please enter Selenium code');
        return;
    }
    
    if (!settings.apiKey) {
        updateStatus('❌ Please configure API key in settings');
        modal.style.display = 'block';
        return;
    }
    
    const convertBtn = document.getElementById('convertBtn');
    convertBtn.disabled = true;
    updateStatus('🔵 Converting...');
    
    detectPatterns(code);
    
    try {
        const response = await fetch('/api/convert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                code: code,
                api_key: settings.apiKey,
                model: settings.selectedModel
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            outputEditor.setValue(data.converted_code);
            updateStatus('✅ Conversion successful');
            
            // Show conversion info
            const infoDiv = document.getElementById('conversionInfo');
            infoDiv.style.display = 'block';
            
            document.getElementById('confidenceText').textContent = 
                `Confidence: ${data.conversion_confidence}%`;
            
            const warnings = data.patterns_detected.waits_removed > 0 
                ? `Removed ${data.patterns_detected.waits_removed} explicit waits` 
                : 'No warnings';
            document.getElementById('warningsText').textContent = `Warnings: ${warnings}`;
            
            const explanations = data.conversion_explanations.filter(e => e).join(', ');
            document.getElementById('explanationsText').textContent = 
                `Explanations: ${explanations || 'Standard conversion applied'}`;
        } else {
            updateStatus('❌ Error: ' + data.error);
            outputEditor.setValue('// Conversion failed: ' + data.error);
        }
    } catch (error) {
        updateStatus('❌ Network error: ' + error.message);
        outputEditor.setValue('// Network error: ' + error.message);
    } finally {
        convertBtn.disabled = false;
    }
};

// Copy to Clipboard
document.getElementById('copyBtn').onclick = () => {
    const code = outputEditor.getValue();
    
    if (!code.trim()) {
        updateStatus('❌ No code to copy');
        return;
    }
    
    navigator.clipboard.writeText(code).then(() => {
        updateStatus('✅ Copied to clipboard');
    }).catch(err => {
        updateStatus('❌ Failed to copy');
    });
};

// Clear Editors
document.getElementById('clearBtn').onclick = () => {
    inputEditor.setValue('');
    outputEditor.setValue('');
    document.getElementById('detectionBadges').innerHTML = '';
    document.getElementById('conversionInfo').style.display = 'none';
    updateStatus('Ready');
};

// Update Status
function updateStatus(message) {
    document.getElementById('statusText').textContent = message;
}
