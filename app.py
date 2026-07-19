import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes to allow frontend to communicate with it

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')
VECTORIZER_PATH = os.path.join(BASE_DIR, 'vectorizer.pkl')

model = None
vectorizer = None

def load_model():
    global model, vectorizer
    if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
        try:
            print("Loading machine learning model and vectorizer...")
            model = joblib.load(MODEL_PATH)
            vectorizer = joblib.load(VECTORIZER_PATH)
            print("Model and vectorizer loaded successfully.")
            return True
        except Exception as e:
            print(f"Error loading model or vectorizer: {e}")
            return False
    else:
        print("Model or vectorizer files not found. Please train the model first by running train.py.")
        return False

# Attempt to load model on startup
load_model()

@app.route('/api/status', methods=['GET'])
def get_status():
    global model, vectorizer
    # Re-check if model exists if it wasn't loaded successfully
    is_loaded = (model is not None and vectorizer is not None)
    if not is_loaded:
        is_loaded = load_model()

    return jsonify({
        'status': 'ready' if is_loaded else 'needs_training',
        'message': 'Model is trained and ready.' if is_loaded else 'Model is not trained yet. Please run train.py.'
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    global model, vectorizer
    
    # Reload model if it's not loaded
    if model is None or vectorizer is None:
        if not load_model():
            return jsonify({
                'error': 'Model is not trained yet. Please run train.py in the backend folder first.'
            }), 503

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No input data provided.'}), 400

    title = data.get('title', '').strip()
    text = data.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Article content (text) is required for prediction.'}), 400

    # Preprocess input (combine title and text as done during training)
    combined_text = f"{title} {text}"

    try:
        # Transform the input text
        text_vectorized = vectorizer.transform([combined_text])

        # Predict classification and get probabilities
        prediction = model.predict(text_vectorized)[0] # 'REAL' or 'FAKE'
        probabilities = model.predict_proba(text_vectorized)[0] # [prob_class_0, prob_class_1]
        
        # Map probabilities to classes
        class_probabilities = {cls: float(prob) for cls, prob in zip(model.classes_, probabilities)}
        
        confidence = class_probabilities.get(prediction, 0.0)

        return jsonify({
            'prediction': prediction,
            'confidence': confidence,
            'probabilities': class_probabilities,
            'title': title,
            'text_length': len(text)
        })

    except Exception as e:
        return jsonify({'error': f'An error occurred during prediction: {str(e)}'}), 500

if __name__ == '__main__':
    # Run the server on localhost:5000
    print("Starting Flask server...")
    app.run(host='127.0.0.1', port=5000, debug=True)
