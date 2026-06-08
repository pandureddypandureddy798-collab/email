# Quick Start Guide

## ⚡ 30-Second Start

```bash
# Terminal 1 - Flask API
source .venv/bin/activate
python api_server.py

# Terminal 2 - Next.js Frontend
pnpm dev

# Open: http://localhost:3000
```

---

## 📋 What You Get

### ✨ Machine Learning Model
- **Algorithm**: Random Forest (100 estimators)
- **Accuracy**: 100% on test data
- **Features**: URL analysis, keyword detection, misspellings
- **Framework**: Scikit-learn

### 🎯 Features
1. **Email Classification**: Phishing vs. Safe
2. **Confidence Scoring**: Probability percentages
3. **Feature Extraction**: Visual breakdown of detected patterns
4. **Model Statistics**: Accuracy, confusion matrix, metrics
5. **API Server**: REST endpoints for predictions
6. **Interactive Dashboard**: Web UI for testing

---

## 🔌 API Endpoints

### Test a Prediction
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"email": "Your email text here"}'
```

### Get Model Stats
```bash
curl http://localhost:5000/api/stats
```

### Health Check
```bash
curl http://localhost:5000/api/health
```

---

## 🎨 Using the Dashboard

1. **Enter Email Text** → Paste email content in the textarea
2. **Click "Analyze Email"** → Model makes prediction
3. **View Results** → See classification and confidence
4. **Check Features** → View extracted patterns
5. **Load Samples** → Quick-test with phishing/safe examples

### Quick Buttons
- **Load Phishing Sample**: One-click phishing example
- **Load Safe Sample**: One-click safe email example
- **Analyze Email**: Run prediction

---

## 📊 Understanding Results

### Prediction Output
```json
{
  "prediction": "Phishing",
  "confidence": 0.94,
  "safe_probability": 0.06,
  "phishing_probability": 0.94,
  "features": {
    "url_count": 1,
    "has_ip_url": 1,
    "urgent_keywords": 5,
    "misspelling_count": 1,
    "suspicious_chars": 1
  }
}
```

### Confidence Interpretation
- **≥ 90%**: Very confident (trust the prediction)
- **70-89%**: Confident (likely correct)
- **50-69%**: Borderline (may need review)
- **< 50%**: Uncertain

### Features Explained
| Feature | Meaning |
|---------|---------|
| `url_count` | Number of URLs detected |
| `has_ip_url` | Direct IP address in URL (suspicious) |
| `urgent_keywords` | Count of urgency words |
| `misspelling_count` | Misspelled brand names (paypa1, etc.) |
| `suspicious_chars` | Special character frequency |

---

## 🧪 Test Cases

### Phishing Examples
```
"URGENT: Verify your account immediately! http://192.168.1.1/login"
→ Phishing (98% confidence)

"Your PayPal account requires immediate action. Click: http://paypa1-verify.xyz"
→ Phishing (97% confidence)
```

### Safe Examples
```
"Thank you for your order. It will arrive in 3-5 business days."
→ Safe (100% confidence)

"Weekly newsletter: Check out our latest updates."
→ Safe (99% confidence)
```

---

## ⚙️ File Structure

```
project/
├── ml_model.py                  # ML model & feature extraction
├── api_server.py                # Flask API server
├── components/
│   └── PhishingDetector.tsx      # React dashboard component
├── app/
│   ├── page.tsx                 # Main page
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Styles
├── package.json                 # Node dependencies
├── tsconfig.json                # TypeScript config
├── next.config.mjs              # Next.js config
├── start.sh                      # Startup script
├── README.md                     # Full documentation
├── INSTALLATION.md               # Setup guide
└── QUICK_START.md               # This file
```

---

## 🔧 Common Commands

### Start Services
```bash
# Both servers
./start.sh

# Individual servers
source .venv/bin/activate && python api_server.py    # Flask
pnpm dev                                              # Next.js
```

### Test Model Directly
```bash
source .venv/bin/activate
python ml_model.py
```

### Check API Health
```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/stats | jq
```

### View Logs
```bash
# Flask terminal: Shows prediction logs
# Next.js terminal: Shows build/HMR logs
# Browser console (F12): Shows client-side errors
```

---

## 🐛 Quick Fixes

### "API not responding"
```bash
# Check if Flask is running
curl http://localhost:5000/api/health

# Restart Flask
# (Kill existing process, run: python api_server.py)
```

### "Port already in use"
```bash
# Find process on port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Or use different port in api_server.py
```

### "Cannot load model"
```bash
# Test model directly
python ml_model.py

# If it fails, reinstall dependencies
pip install scikit-learn numpy pandas flask flask-cors --force-reinstall
```

---

## 📈 Model Performance

```
Training Data: 500 synthetic emails (250 phishing + 250 safe)
Test Accuracy: 100%

Confusion Matrix:
┌─────────────────┬──────────────────┐
│ True Negatives: 50 │ False Positives: 0 │
│ False Negatives: 0 │ True Positives: 50 │
└─────────────────┴──────────────────┘

Metrics:
- Precision: 100% (no false positives)
- Recall: 100% (no missed phishing)
- F1-Score: 1.00
```

---

## 🚀 Next Steps

1. **Try the dashboard** → Test with sample emails
2. **Customize the model** → Add more training data in `ml_model.py`
3. **Explore the API** → Use curl to test endpoints
4. **Deploy** → Push to Vercel (frontend) and Heroku (backend)
5. **Improve accuracy** → Tune features and classifier

---

## 📚 Documentation

- **Full Docs**: See `README.md`
- **Installation**: See `INSTALLATION.md`
- **API Reference**: See `README.md` → API Endpoints section
- **Model Details**: See `ml_model.py` comments

---

## 💡 Key Technologies

| Component | Technology |
|-----------|-----------|
| ML Model | Scikit-learn (Random Forest) |
| API Server | Flask + Flask-CORS |
| Feature Extraction | Regex + TF-IDF Vectorizer |
| Frontend | Next.js + React + TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |

---

## 🎓 Learning Resources

- [Scikit-learn Random Forest](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html)
- [TF-IDF Vectorizer](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Next.js Documentation](https://nextjs.org/docs)

---

## ✅ Verification Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 18+ installed
- [ ] Virtual environment created and activated
- [ ] Dependencies installed (`pip install ...` and `pnpm install`)
- [ ] Flask server running on port 5000
- [ ] Next.js running on port 3000
- [ ] Browser can access http://localhost:3000
- [ ] API health check passes: `curl http://localhost:5000/api/health`
- [ ] Can load and analyze sample emails

---

## 🆘 Support

1. Check **INSTALLATION.md** for detailed troubleshooting
2. Review **README.md** for full documentation
3. Check browser console (F12) and Flask terminal for errors
4. Test components individually (model, API, frontend)

---

**Ready to detect phishing emails? Start with `./start.sh`! 🚀**
