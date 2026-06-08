"""
Phishing Email Detection Model using Scikit-learn
Trains a classifier on synthetic email data with feature extraction
"""

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import re
import pickle
import json

class PhishingEmailDetector:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100, stop_words='english')
        self.classifier = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model_trained = False
        self.accuracy = None
        self.confusion_matrix_data = None
        
    def extract_features(self, email_text):
        """
        Extract features from email text:
        - URL count
        - Suspicious keywords
        - Urgency indicators
        - Misspellings
        """
        features = {
            'url_count': len(re.findall(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', email_text)),
            'has_ip_url': 1 if re.search(r'http[s]?://\d+\.\d+\.\d+\.\d+', email_text) else 0,
            'urgent_keywords': len(re.findall(r'(urgent|verify|confirm|immediate|click|action required|update|suspended|expired|locked)', email_text, re.IGNORECASE)),
            'misspelling_count': len(re.findall(r'paypa1|amaz0n|bankk|acce[ss]', email_text, re.IGNORECASE)),
            'suspicious_chars': len(re.findall(r'[!@#$%^&*]', email_text)),
        }
        return features
    
    def generate_synthetic_dataset(self, n_samples=500):
        """Generate synthetic phishing and legitimate emails"""
        phishing_templates = [
            "Click here to verify your account: http://192.168.1.1/login?user={} Your account is suspended!",
            "URGENT: Confirm your paypa1 password immediately. Action required: click here",
            "Your bank account has been locked. Update your information now http://fake-bank.xyz/update",
            "Amazon urgent notice: Verify your account within 24 hours http://amaz0n-secure.tk/verify",
            "Dear customer, confirm your identity http://10.0.0.1/confirm - IMMEDIATE ACTION REQUIRED",
            "Click to unlock your account! http://malicious-site.xyz/login Verify now!",
            "Your payment failed. Update billing info: http://192.168.0.1/pay?session=xyz123",
            "Re-confirm your credentials http://acces-account.xyz - Urgent!",
            "Prize winner! Claim now: http://spam-prize.tk/claim?id=123",
            "IRS refund pending. Verify SSN http://fake-irs.xyz/refund URGENT!",
        ]
        
        legitimate_templates = [
            "Hi there, Thanks for signing up! You can access your account at our official site.",
            "Weekly newsletter: Check out our latest updates and features on our website.",
            "Order confirmation: Your purchase has been processed successfully.",
            "Meeting reminder: Your team meeting is scheduled for tomorrow at 2 PM.",
            "Password reset confirmation: You requested to reset your password.",
            "Thank you for your purchase. Your order will be delivered in 3-5 business days.",
            "We've updated our privacy policy. Please review the changes in your account settings.",
            "Invitation: You're invited to join our professional network community.",
            "Monthly report: Here's a summary of your account activity this month.",
            "Feedback request: We'd love to hear your thoughts on your experience with us.",
        ]
        
        emails = []
        labels = []
        
        # Generate phishing emails
        for i in range(n_samples // 2):
            template = phishing_templates[i % len(phishing_templates)]
            email = template.format(np.random.randint(1000, 9999))
            emails.append(email)
            labels.append(1)  # 1 for phishing
        
        # Generate legitimate emails
        for i in range(n_samples // 2):
            template = legitimate_templates[i % len(legitimate_templates)]
            emails.append(template)
            labels.append(0)  # 0 for safe
        
        return emails, labels
    
    def train(self, emails=None, labels=None):
        """Train the model on email data"""
        if emails is None or labels is None:
            emails, labels = self.generate_synthetic_dataset(n_samples=500)
        
        # Vectorize emails
        X = self.vectorizer.fit_transform(emails)
        y = np.array(labels)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Train classifier
        self.classifier.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.classifier.predict(X_test)
        self.accuracy = accuracy_score(y_test, y_pred)
        cm = confusion_matrix(y_test, y_pred)
        self.confusion_matrix_data = {
            'tn': int(cm[0, 0]),
            'fp': int(cm[0, 1]),
            'fn': int(cm[1, 0]),
            'tp': int(cm[1, 1]),
            'labels': ['Safe', 'Phishing']
        }
        
        # Store metrics
        self.classification_report = classification_report(
            y_test, y_pred, 
            target_names=['Safe', 'Phishing'],
            output_dict=True
        )
        
        self.model_trained = True
        print(f"[v0] Model trained. Accuracy: {self.accuracy:.2%}")
        
    def predict(self, email_text):
        """Predict if an email is phishing or safe"""
        if not self.model_trained:
            raise ValueError("Model not trained yet")
        
        # Vectorize input
        X = self.vectorizer.transform([email_text])
        
        # Predict
        prediction = self.classifier.predict(X)[0]
        probability = self.classifier.predict_proba(X)[0]
        
        # Extract features for explanation
        features = self.extract_features(email_text)
        
        return {
            'prediction': 'Phishing' if prediction == 1 else 'Safe',
            'confidence': float(max(probability)),
            'phishing_probability': float(probability[1]),
            'safe_probability': float(probability[0]),
            'features': features
        }
    
    def get_model_stats(self):
        """Get model statistics"""
        return {
            'trained': self.model_trained,
            'accuracy': float(self.accuracy) if self.accuracy else None,
            'confusion_matrix': self.confusion_matrix_data,
            'classification_report': self.classification_report if hasattr(self, 'classification_report') else None
        }
    
    def save_model(self, filepath):
        """Save model to file"""
        with open(filepath, 'wb') as f:
            pickle.dump(self, f)
    
    @staticmethod
    def load_model(filepath):
        """Load model from file"""
        with open(filepath, 'rb') as f:
            return pickle.load(f)


# Initialize and train model
detector = PhishingEmailDetector()
detector.train()

if __name__ == '__main__':
    # Test the model
    test_phishing = "URGENT: Verify your paypa1 account immediately! Click here http://192.168.1.1/verify"
    test_safe = "Thank you for your purchase. Your order will arrive in 3-5 business days."
    
    print("\n=== Phishing Email Detection Model ===\n")
    
    print("Test Phishing Email:")
    print(test_phishing)
    result = detector.predict(test_phishing)
    print(f"Result: {result['prediction']} ({result['confidence']:.2%} confidence)\n")
    
    print("Test Safe Email:")
    print(test_safe)
    result = detector.predict(test_safe)
    print(f"Result: {result['prediction']} ({result['confidence']:.2%} confidence)\n")
    
    print("Model Statistics:")
    stats = detector.get_model_stats()
    print(f"Accuracy: {stats['accuracy']:.2%}")
    print(f"Confusion Matrix: {stats['confusion_matrix']}\n")
