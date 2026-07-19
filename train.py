import os
import requests
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_URL = 'https://raw.githubusercontent.com/lutzhamel/fake-news/master/data/fake_or_real_news.csv'
DATA_PATH = os.path.join(BASE_DIR, 'fake_or_real_news.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')
VECTORIZER_PATH = os.path.join(BASE_DIR, 'vectorizer.pkl')

def download_dataset():
    if os.path.exists(DATA_PATH):
        print(f"Dataset already exists at {DATA_PATH}. Skipping download.")
        return
    
    print(f"Downloading dataset from {DATA_URL}...")
    try:
        response = requests.get(DATA_URL, stream=True)
        response.raise_for_status()
        with open(DATA_PATH, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print("Download complete.")
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        raise e

def train_model():
    # 1. Ensure dataset is downloaded
    download_dataset()

    # 2. Load dataset
    print("Loading dataset...")
    df = pd.read_csv(DATA_PATH)
    print(f"Dataset shape: {df.shape}")

    # Fill NaN values with empty string
    df['title'] = df['title'].fillna('')
    df['text'] = df['text'].fillna('')

    # Combine Title and Text for better training
    df['total_text'] = df['title'] + " " + df['text']

    X = df['total_text']
    y = df['label'] # 'REAL' or 'FAKE'

    # 3. Train-test split
    print("Splitting dataset into train and test sets...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # 4. TF-IDF Vectorization
    print("Vectorizing text data using TF-IDF...")
    vectorizer = TfidfVectorizer(stop_words='english', max_df=0.7, min_df=2)
    X_train_tfidf = vectorizer.fit_transform(X_train)
    X_test_tfidf = vectorizer.transform(X_test)

    # 5. Train Logistic Regression model
    print("Training Logistic Regression model...")
    model = LogisticRegression(max_iter=1000, solver='lbfgs')
    model.fit(X_train_tfidf, y_train)

    # 6. Evaluate Model
    print("Evaluating model...")
    predictions = model.predict(X_test_tfidf)
    accuracy = accuracy_score(y_test, predictions)
    print(f"\nModel Accuracy: {accuracy * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, predictions))

    # 7. Save Model and Vectorizer
    print(f"Saving model to {MODEL_PATH} and vectorizer to {VECTORIZER_PATH}...")
    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)
    print("Training process finished successfully!")

if __name__ == '__main__':
    train_model()
