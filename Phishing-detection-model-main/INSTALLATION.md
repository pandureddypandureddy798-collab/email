# Installation & Setup Guide

## System Requirements

- **Python**: 3.8 or higher
- **Node.js**: 18 or higher
- **npm/pnpm**: Latest version
- **OS**: macOS, Linux, or Windows (with WSL2)

## Quick Start (5 minutes)

### 1. Install Python Dependencies

```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install ML packages
pip install scikit-learn numpy pandas flask flask-cors
```

### 2. Install Node Dependencies

```bash
pnpm install
# or: npm install / yarn install
```

### 3. Start Both Servers

**Terminal 1 - Flask ML API Server:**
```bash
source .venv/bin/activate
python api_server.py
# Output: WARNING in app.run(), running on http://0.0.0.0:5000
```

**Terminal 2 - Next.js Frontend:**
```bash
pnpm dev
# Output: ▲ Next.js [version]
#         - Local: http://localhost:3000
```

### 4. Open Browser

Visit: **http://localhost:3000**

---

## Detailed Installation

### Step 1: Python Environment Setup

#### macOS / Linux:
```bash
# Create virtual environment
python3 -m venv .venv

# Activate it
source .venv/bin/activate

# Verify activation (should show (.venv) in prompt)
which python
# Should show: /path/to/.venv/bin/python
```

#### Windows (PowerShell):
```powershell
# Create virtual environment
python -m venv .venv

# Activate it
.\.venv\Scripts\Activate.ps1

# If you get execution policy error, run:
# Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Step 2: Install Python Packages

With virtual environment activated:

```bash
# Upgrade pip first
pip install --upgrade pip

# Install all required packages
pip install scikit-learn numpy pandas flask flask-cors

# Verify installation
python -c "import sklearn; print(sklearn.__version__)"
# Should output: 1.9.0 (or similar)
```

**Package Details:**
- `scikit-learn`: ML algorithms and evaluation metrics
- `numpy`: Numerical computing
- `pandas`: Data manipulation (optional, used for clarity)
- `flask`: Web API framework
- `flask-cors`: Cross-origin resource sharing

### Step 3: Install Node.js Dependencies

```bash
# Check Node version
node --version  # Should be v18+ 
npm --version   # Should be v9+

# Install frontend dependencies
pnpm install

# If pnpm not installed:
npm install -g pnpm
pnpm install
```

---

## Starting the Application

### Method 1: Using Startup Script

```bash
chmod +x start.sh
./start.sh
```

This script will:
1. Activate Python virtual environment
2. Start Flask API server on port 5000
3. Start Next.js on port 3000
4. Display startup information

### Method 2: Manual Start (Recommended for Development)

**Terminal Session 1 - Python API:**
```bash
cd /path/to/project

# Activate Python environment
source .venv/bin/activate

# Run Flask server
python api_server.py

# Expected output:
# [v0] Initializing phishing detection model...
# [v0] Model trained and ready to serve predictions
#  * Running on http://0.0.0.0:5000
```

**Terminal Session 2 - Next.js:**
```bash
cd /path/to/project

# Run dev server
pnpm dev

# Expected output:
#   ▲ Next.js 16.2.6
#   - Local: http://localhost:3000
#   - Environments: .env.local
```

**Open Browser:**
```
http://localhost:3000
```

---

## Troubleshooting

### Python Issues

#### ModuleNotFoundError: No module named 'sklearn'

```bash
# Verify virtual environment is activated
which python  # Should show .venv/bin/python

# Reinstall packages
pip install --upgrade scikit-learn numpy pandas flask flask-cors
```

#### Python 3 not found

```bash
# Check installed Python versions
python3 --version

# Use python3 explicitly
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install scikit-learn numpy pandas flask flask-cors
```

### API Server Issues

#### Port 5000 already in use

```bash
# Find process using port 5000
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows

# Or use a different port in api_server.py:
# app.run(host='0.0.0.0', port=5001)
```

#### "Connection refused" when accessing API

1. Verify Flask server is running: `curl http://localhost:5000/api/health`
2. Check Flask terminal for error messages
3. Ensure both servers are started before using the app

### Frontend Issues

#### Port 3000 already in use

```bash
# Kill process on port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Or specify different port
PORT=3001 pnpm dev
```

#### "Cannot fetch API"

1. Ensure Flask server is running on port 5000
2. Check browser console (F12) for CORS errors
3. Verify API health: `curl http://localhost:5000/api/health`

#### npm/pnpm dependencies issue

```bash
# Clear cache
pnpm install --no-frozen-lockfile

# Or reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Model Issues

#### Model not training

```bash
# Test model directly
python ml_model.py

# Should output:
# [v0] Model trained. Accuracy: 100.00%
# =Phishing Email Detection Model===
```

#### Low accuracy

The model is trained on synthetic data. Real-world performance may vary. To improve:
1. Add more training examples in `ml_model.py`
2. Adjust feature extraction thresholds
3. Try different classifiers (SVC, MLPClassifier, etc.)

---

## Environment Variables

### Python (api_server.py)

Optional environment variables:

```bash
# Flask configuration
FLASK_ENV=development
FLASK_DEBUG=1

# Change API port (default 5000)
FLASK_PORT=5000
```

### Node.js (next.js)

Optional environment variables:

```bash
# Next.js configuration
NODE_ENV=development
PORT=3000

# API endpoint (if running on different host/port)
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## Development Workflow

### Making Code Changes

**Python (ML Model):**
1. Edit `ml_model.py` or `api_server.py`
2. Stop Flask server (Ctrl+C)
3. Restart: `python api_server.py`
4. Test with: `curl http://localhost:5000/api/health`

**Next.js (Frontend):**
1. Edit files in `components/` or `app/`
2. Changes auto-reload (no restart needed)
3. Refresh browser to see changes

### Testing

**Test API Endpoints:**
```bash
# Health check
curl http://localhost:5000/api/health

# Get model stats
curl http://localhost:5000/api/stats | jq

# Test prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"email": "URGENT: Click here!"}'
```

**Test Frontend:**
- Visit http://localhost:3000
- Open browser DevTools (F12)
- Check Console tab for errors
- Use Network tab to inspect API calls

---

## Deployment

### Deploy to Vercel (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Note: The backend ML API must also be deployed separately (e.g., Heroku, AWS, etc.)

### Deploy Flask to Heroku

```bash
# Create Procfile
echo "web: gunicorn api_server:app" > Procfile

# Install gunicorn
pip install gunicorn

# Create requirements.txt
pip freeze > requirements.txt

# Deploy to Heroku
heroku create your-app-name
git push heroku main
```

---

## Production Setup

### For Production Deployment:

1. **Install production dependencies:**
   ```bash
   pip install gunicorn python-dotenv
   pnpm install --prod
   ```

2. **Update api_server.py:**
   ```python
   app.run(host='0.0.0.0', port=5000, debug=False)
   ```

3. **Set environment variables:**
   ```bash
   export FLASK_ENV=production
   export NODE_ENV=production
   ```

4. **Build Next.js:**
   ```bash
   pnpm build
   pnpm start
   ```

---

## Checking Installation

Run this to verify everything is installed correctly:

```bash
# Python check
python -c "import sklearn, numpy, pandas, flask; print('✓ All Python packages installed')"

# Node check
npm list next react tailwindcss 2>/dev/null | head -5

# Check ports are available
curl http://localhost:5000/api/health 2>/dev/null && echo "✓ API port available" || echo "⚠ API port in use"
curl http://localhost:3000 2>/dev/null && echo "✓ Frontend port available" || echo "⚠ Frontend port in use"
```

---

## Getting Help

1. **Check logs:**
   - Flask terminal: Look for error messages
   - Browser console (F12): Check for client errors
   - Network tab: Inspect API requests/responses

2. **Test components individually:**
   ```bash
   # Test ML model
   python ml_model.py
   
   # Test API
   curl http://localhost:5000/api/health
   ```

3. **Verify ports:**
   ```bash
   lsof -i :5000  # Flask
   lsof -i :3000  # Next.js
   ```

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Start both servers
3. ✅ Open http://localhost:3000
4. ✅ Test with sample emails
5. 🔄 Customize the model
6. 📊 Add more training data
7. 🚀 Deploy to production

---

**Happy email detection! 🎉**
