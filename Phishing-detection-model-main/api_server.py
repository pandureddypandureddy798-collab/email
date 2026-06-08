"""
Flask API for Phishing Email Detection Model
Serves predictions and model statistics
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from ml_model import PhishingEmailDetector
import os
import sys

app = Flask(__name__)
CORS(app)

# Initialize and train the model
print("[v0] Initializing phishing detection model...")
detector = PhishingEmailDetector()
detector.train()
print("[v0] Model trained and ready to serve predictions")

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict if an email is phishing or safe
    Expects JSON: {"email": "email text here"}
    """
    try:
        data = request.json
        email_text = data.get('email', '')
        
        if not email_text or len(email_text.strip()) < 10:
            return jsonify({
                'error': 'Email text is too short (minimum 10 characters)'
            }), 400
        
        result = detector.predict(email_text)
        return jsonify(result), 200
        
    except Exception as e:
        print(f"[v0] Error in predict: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get model statistics including accuracy and confusion matrix"""
    try:
        stats = detector.get_model_stats()
        return jsonify(stats), 200
    except Exception as e:
        print(f"[v0] Error in stats: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'model_trained': detector.model_trained
    }), 200

@app.route('/api/test-emails', methods=['GET'])
def test_emails():
    """Get sample test emails for demonstration"""
    test_samples = {
        'phishing': [
            "URGENT: Verify your account immediately! http://192.168.1.1/login Click here now!",
            "Your PayPal account has been locked. Update your password: http://paypa1-verify.xyz",
            "Amazon Security Alert: Confirm your identity within 24 hours http://amaz0n-update.tk",
        ],
        'safe': [
            "Thank you for your purchase! Your order will arrive in 3-5 business days.",
            "Weekly digest: Check out our latest blog posts and updates on our website.",
            "Meeting reminder: Your team sync is scheduled for tomorrow at 2 PM.",
        ]
    }
    return jsonify(test_samples), 200

if __name__ == '__main__':
    # Development server
    app.run(host='0.0.0.0', port=5000, debug=False)
