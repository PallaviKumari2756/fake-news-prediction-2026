# Fake News Prediction System (Hinglish Guide)

Yeh ek end-to-end Machine Learning web application hai jo news articles ki credibility (sachhai) ko evaluate karta hai. Isme Python Flask backend hai jo text patterns ko analyze karne ke liye Logistic Regression model ka use karta hai, aur ek beautiful Glassmorphism-style modern frontend interface hai.

---

## Project Structure

```
fake_news_prediction/
├── backend/
│   ├── requirements.txt   # Python package ki dependencies (Flask, scikit-learn, etc.)
│   ├── train.py           # ML Model training script (dataset download aur train karne ke liye)
│   ├── app.py             # Flask API server
│   ├── model.pkl          # Saved Logistic Regression model (training ke baad banta hai)
│   └── vectorizer.pkl     # Saved TF-IDF vectorizer (training ke baad banta hai)
└── frontend/
    ├── index.html         # Premium User Interface (HTML page)
    ├── style.css          # Design aur styling (Modern Dark-Mode / Glassmorphism)
    └── app.js             # Button actions, API calls aur circle gauge rendering
```

---

## Kaise Setup Aur Run Karein

### Prerequisites

- Aapke system me Python 3.8+ (Python 3.14 recommended) hona chahiye.
- Training ke dauran dataset download karne ke liye Internet Connection hona chahiye.

### Step 1: Dependencies Install Karein

Apne terminal ya Git Bash ko open karein, project directory ke andar jayein, aur ye command run karke libraries install karein:

```bash
pip install -r backend/requirements.txt
```

### Step 2: AI Model Train Karein

Server ko run karne se pehle, aapko dataset download karke model ko train karna hoga. Iske liye ye training script chalaein:

```bash
python backend/train.py
```

Yeh script ye saare kaam karega:
1. Standard **Fake or Real News Dataset** (~30MB) ko automatic download karega aur locally `fake_or_real_news.csv` naam se save karega.
2. Articles ke titles aur body text ko merge karke clean karega.
3. Text contents ko `TfidfVectorizer` se numeric formats me convert karega.
4. Ek `LogisticRegression` classification model train karega.
5. Verification ke liye test set par accuracy show karega (lagbhag **91.63%**).
6. Trained model (`model.pkl`) aur vectorizer (`vectorizer.pkl`) ko backend directory me export (save) kar dega.

### Step 3: Flask API Server Start Karein

Ab backend API server ko run karein taaki frontend predictions kar sake:

```bash
python backend/app.py
```

Server background me start ho jayega aur `http://127.0.0.1:5000` par request listen karega.

### Step 4: Frontend App Open Karein

Ab prediction interface use karne ke liye:
- `frontend/` directory me jayein.
- Directly **`index.html`** ko apne kisi bhi browser (Chrome, Edge, Firefox) me double-click karke open kar lein.

---

## Features aur Working Details

* **Interactive Presets:** UI me diye gaye built-in **Real News** aur **Fake News** buttons par click karke aap instantly test kar sakte hain bina kahi se text copy kiye.
* **Linguistic Analysis (NLP):** TF-IDF vectorization ka use karke yeh model sentences ka tone, word association, aur structure analyze karta hai.
* **Dynamic Confidence Meter:** Logistic Regression ke probability output (`predict_proba`) ka use karke realtime confidence percentage gauge (circle) render hota hai.
* **Premium Dark UI:** Isko custom glassmorphic accents, glowing shadows, responsive layout aur clean micro-animations ke sath smooth banaya gaya hai.
