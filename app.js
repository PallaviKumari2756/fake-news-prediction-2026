// Backend API Configuration
const API_BASE_URL = 'https://fake-news-prediction-2026.onrender.com/api/predict';

// DOM Elements
const backendStatus = document.getElementById('backendStatus');
const articleTitle = document.getElementById('articleTitle');
const articleText = document.getElementById('articleText');
const wordCount = document.getElementById('wordCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const modelWarning = document.getElementById('modelWarning');

// Preset Buttons
const presetRealBtn = document.getElementById('presetReal');
const presetFakeBtn = document.getElementById('presetFake');

// Output Panels
const outputPanel = document.getElementById('outputPanel');
const idleContent = document.getElementById('idleContent');
const resultContent = document.getElementById('resultContent');
const clearBtn = document.getElementById('clearBtn');

// Result Elements
const verdictBadge = document.getElementById('verdictBadge');
const verdictValue = document.getElementById('verdictValue');
const confidenceRing = document.getElementById('confidenceRing');
const confidenceValue = document.getElementById('confidenceValue');
const probRealValue = document.getElementById('probRealValue');
const probRealBar = document.getElementById('probRealBar');
const probFakeValue = document.getElementById('probFakeValue');
const probFakeBar = document.getElementById('probFakeBar');
const explanationText = document.getElementById('explanationText');

// Radial Gauge Setup
const RING_RADIUS = 70;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// Initialize Radial Gauge Stroke Dasharray
confidenceRing.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
confidenceRing.style.strokeDashoffset = RING_CIRCUMFERENCE;

// Sample Datasets for Presets
const SAMPLES = {
    real: {
        title: "Kerry to go to Paris in gesture of sympathy",
        text: "U.S. Secretary of State John F. Kerry said Monday that he will stop in Paris later this week, amid criticism that no top American officials attended Sunday's unity march against terrorism. Kerry said he expects to arrive in Paris Thursday evening, as he heads home after a week abroad. He said he will meet with French Foreign Minister Laurent Fabius and express sympathy for the victims of the attacks on the Charlie Hebdo satirical weekly and a kosher grocery store."
    },
    fake: {
        title: "Watch The Exact Moment Paul Ryan Committed Political Suicide",
        text: "Google Pinterest Digg Linkedin Reddit Stumbleupon Print Delicious Pocket Tumblr There are two fundamental truths in this world: Paul Ryan desperately wants to be president. And Paul Ryan will never be president. Today proved it. In a particularly staggering example of political cowardice, Paul Ryan re-re-re-reversed course and announced that he will vote for Donald Trump. The Republican Speaker of the House had previously distanced himself from Trump, but has now surrendered to party pressure in a move that analysts say ruins his future credibility."
    }
};

// Update Word Count dynamically
function updateWordCount() {
    const text = articleText.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
}

articleText.addEventListener('input', updateWordCount);

// Load Presets
presetRealBtn.addEventListener('click', () => {
    articleTitle.value = SAMPLES.real.title;
    articleText.value = SAMPLES.real.text;
    updateWordCount();
    clearResults();
});

presetFakeBtn.addEventListener('click', () => {
    articleTitle.value = SAMPLES.fake.title;
    articleText.value = SAMPLES.fake.text;
    updateWordCount();
    clearResults();
});

// Update Circle progress
function setConfidence(percent, isReal) {
    const offset = RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;
    confidenceRing.style.strokeDashoffset = offset;
    
    // Change color of circle based on label
    if (isReal) {
        confidenceRing.style.stroke = '#10b981'; // Green
        confidenceRing.style.filter = 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.4))';
    } else {
        confidenceRing.style.stroke = '#ef4444'; // Red
        confidenceRing.style.filter = 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.4))';
    }
}

// Clear Results View
function clearResults() {
    outputPanel.classList.add('idly-state');
    idleContent.classList.remove('hidden');
    resultContent.classList.add('hidden');
}

clearBtn.addEventListener('click', () => {
    articleTitle.value = '';
    articleText.value = '';
    updateWordCount();
    clearResults();
});

// Check Backend Connection & Model Status
async function checkBackendStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/status`);
        if (!response.ok) throw new Error('Backend error');
        
        const data = await response.json();
        
        const dot = backendStatus.querySelector('.status-dot');
        const text = backendStatus.querySelector('.status-text');
        
        if (data.status === 'ready') {
            dot.className = 'status-dot dot-green';
            text.textContent = 'AI Model Ready';
            modelWarning.classList.add('hidden');
            analyzeBtn.disabled = false;
        } else {
            dot.className = 'status-dot dot-yellow';
            text.textContent = 'Model Needs Training';
            modelWarning.classList.remove('hidden');
            analyzeBtn.disabled = false; // still allow trying, API will throw informative error
        }
    } catch (error) {
        console.error('Failed to connect to backend:', error);
        const dot = backendStatus.querySelector('.status-dot');
        const text = backendStatus.querySelector('.status-text');
        
        dot.className = 'status-dot dot-red';
        text.textContent = 'Offline (Run backend/app.py)';
        analyzeBtn.disabled = true;
    }
}

// Perform Prediction
async function analyzeArticle() {
    const textValue = articleText.value.trim();
    const titleValue = articleTitle.value.trim();
    
    if (!textValue) {
        alert('Please paste the news article content before analyzing.');
        return;
    }
    
    // UI state: loading
    const spinner = analyzeBtn.querySelector('.spinner');
    const btnContent = analyzeBtn.querySelector('.btn-content');
    
    analyzeBtn.disabled = true;
    spinner.classList.remove('hidden');
    btnContent.classList.add('hidden');
    
    try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: titleValue,
                text: textValue
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Server error during analysis');
        }
        
        // Show Results
        outputPanel.classList.remove('idly-state');
        idleContent.classList.add('hidden');
        resultContent.classList.remove('hidden');
        
        const isReal = data.prediction === 'REAL';
        const confPercent = Math.round(data.confidence * 100);
        
        // Update Verdict Badge
        verdictValue.textContent = data.prediction === 'REAL' ? 'REAL NEWS' : 'FAKE NEWS';
        verdictBadge.className = `verdict-badge ${isReal ? 'verdict-real' : 'verdict-fake'}`;
        
        // Update Gauge
        confidenceValue.textContent = `${confPercent}%`;
        setConfidence(confPercent, isReal);
        
        // Update Prob bars
        const realProb = Math.round((data.probabilities.REAL || 0) * 100);
        const fakeProb = Math.round((data.probabilities.FAKE || 0) * 100);
        
        probRealValue.textContent = `${realProb}%`;
        probRealBar.style.width = `${realProb}%`;
        probFakeValue.textContent = `${fakeProb}%`;
        probFakeBar.style.width = `${fakeProb}%`;
        
        // Update Explanation
        if (isReal) {
            explanationText.innerHTML = `Our machine learning model analyzed this text and detected grammatical constructs, factual references, and lexical tones that are highly characteristic of <strong>credible news agencies</strong>. The vocabulary distribution shows a strong alignment with verified reports.`;
        } else {
            explanationText.innerHTML = `Our machine learning model flagged this article as highly suspicious. It contains stylistic markers, sensational vocabulary, and narrative features that match the patterns of <strong>fabricated or misleading claims</strong> in our training dataset. Use caution and cross-verify with reliable sources.`;
        }
        
    } catch (error) {
        alert(error.message || 'An error occurred while connecting to the backend API.');
        clearResults();
    } finally {
        // Restore UI state
        analyzeBtn.disabled = false;
        spinner.classList.add('hidden');
        btnContent.classList.remove('hidden');
    }
}

// Event Listeners
analyzeBtn.addEventListener('click', analyzeArticle);

// Run initial status check and repeat every 5 seconds
checkBackendStatus();
setInterval(checkBackendStatus, 5000);
