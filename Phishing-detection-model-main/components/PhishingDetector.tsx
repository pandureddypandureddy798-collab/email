'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Mail, RefreshCw } from 'lucide-react';

interface PredictionResult {
  prediction: string;
  confidence: number;
  phishing_probability: number;
  safe_probability: number;
  features: Record<string, number | string>;
}

interface ModelStats {
  trained: boolean;
  accuracy: number;
  confusion_matrix: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
    labels: string[];
  };
}

export default function PhishingDetector() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [stats, setStats] = useState<ModelStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [error, setError] = useState('');

  // Check if API is ready
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health');
        if (response.ok) {
          setApiReady(true);
          // Load model stats
          const statsResponse = await fetch('http://localhost:5000/api/stats');
          if (statsResponse.ok) {
            const data = await statsResponse.json();
            setStats(data);
          }
        }
      } catch (err) {
        setApiReady(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 2000);
    return () => clearInterval(interval);
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!email.trim() || email.trim().length < 10) {
      setError('Please enter an email with at least 10 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to predict');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleEmail = async (type: 'phishing' | 'safe') => {
    try {
      const response = await fetch('http://localhost:5000/api/test-emails');
      const samples = await response.json();
      const emails = samples[type];
      const randomEmail = emails[Math.floor(Math.random() * emails.length)];
      setEmail(randomEmail);
      setResult(null);
      setError('');
    } catch (err) {
      setError('Failed to load sample email');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Mail className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Phishing Email Detector</h1>
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Machine learning model powered by Scikit-learn. Analyzes email content and features to classify messages as phishing or legitimate.
          </p>
        </div>

        {/* API Status */}
        {!apiReady && (
          <div className="bg-amber-900/30 border border-amber-700 rounded-lg p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-amber-200">
              API is not running. Start the Python server with: <code className="bg-black/30 px-2 py-1 rounded">python api_server.py</code>
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Test Email</h2>

              <form onSubmit={handlePredict} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Content
                  </label>
                  <textarea
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Paste email content here..."
                    className="w-full h-40 bg-slate-900 border border-slate-600 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!apiReady}
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading || !apiReady}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Email'
                    )}
                  </button>
                </div>

                <div className="flex gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => loadSampleEmail('phishing')}
                    disabled={!apiReady || loading}
                    className="flex-1 bg-red-900/30 hover:bg-red-900/50 disabled:opacity-50 text-red-300 py-2 px-3 rounded border border-red-700 transition"
                  >
                    Load Phishing Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSampleEmail('safe')}
                    disabled={!apiReady || loading}
                    className="flex-1 bg-green-900/30 hover:bg-green-900/50 disabled:opacity-50 text-green-300 py-2 px-3 rounded border border-green-700 transition"
                  >
                    Load Safe Sample
                  </button>
                </div>
              </form>

              {/* Prediction Result */}
              {result && (
                <div className="mt-6 pt-6 border-t border-slate-700">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      {result.prediction === 'Phishing' ? (
                        <>
                          <AlertCircle className="w-6 h-6 text-red-500" />
                          <span className="text-red-400 font-semibold text-lg">
                            ⚠️ {result.prediction}
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-6 h-6 text-green-500" />
                          <span className="text-green-400 font-semibold text-lg">
                            ✓ {result.prediction}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="bg-slate-900/50 rounded p-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Confidence:</span>
                        <span className="text-white font-semibold">
                          {(result.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            result.prediction === 'Phishing'
                              ? 'bg-red-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${result.confidence * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-slate-900/50 rounded p-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Safe:</span>
                        <span className="ml-2 text-green-400 font-semibold">
                          {(result.safe_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Phishing:</span>
                        <span className="ml-2 text-red-400 font-semibold">
                          {(result.phishing_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Features Extracted */}
                    <div className="bg-slate-900/50 rounded p-4">
                      <h3 className="text-sm font-semibold text-gray-300 mb-2">
                        Features Extracted:
                      </h3>
                      <div className="space-y-1 text-sm text-gray-400">
                        <div>• URLs found: {result.features.url_count}</div>
                        <div>• IP-based URLs: {result.features.has_ip_url}</div>
                        <div>• Urgency keywords: {result.features.urgent_keywords}</div>
                        <div>• Misspellings detected: {result.features.misspelling_count}</div>
                        <div>• Suspicious characters: {result.features.suspicious_chars}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Statistics Panel */}
          <div className="space-y-6">
            {stats && (
              <>
                {/* Model Accuracy */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Model Accuracy</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-300">Overall Accuracy</span>
                        <span className="text-blue-400 font-bold text-xl">
                          {(stats.accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-3">
                        <div
                          className="h-3 bg-blue-500 rounded-full"
                          style={{ width: `${stats.accuracy * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Confusion Matrix */}
                {stats.confusion_matrix && (
                  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Confusion Matrix</h3>
                    <div className="space-y-3 text-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-green-900/20 border border-green-700 rounded p-2">
                          <div className="text-green-400 text-xs font-semibold">True Negatives</div>
                          <div className="text-white text-lg font-bold">
                            {stats.confusion_matrix.tn}
                          </div>
                        </div>
                        <div className="bg-red-900/20 border border-red-700 rounded p-2">
                          <div className="text-red-400 text-xs font-semibold">False Positives</div>
                          <div className="text-white text-lg font-bold">
                            {stats.confusion_matrix.fp}
                          </div>
                        </div>
                        <div className="bg-red-900/20 border border-red-700 rounded p-2">
                          <div className="text-red-400 text-xs font-semibold">False Negatives</div>
                          <div className="text-white text-lg font-bold">
                            {stats.confusion_matrix.fn}
                          </div>
                        </div>
                        <div className="bg-green-900/20 border border-green-700 rounded p-2">
                          <div className="text-green-400 text-xs font-semibold">True Positives</div>
                          <div className="text-white text-lg font-bold">
                            {stats.confusion_matrix.tp}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-3">
                        TN: Correctly identified safe emails | FP: Safe emails flagged as phishing | FN: Phishing emails missed | TP: Correctly identified phishing
                      </p>
                    </div>
                  </div>
                )}

                {/* Model Info */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Model Info</h3>
                  <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex justify-between">
                      <span>Algorithm:</span>
                      <span className="text-white">Random Forest</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimators:</span>
                      <span className="text-white">100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Features:</span>
                      <span className="text-white">TF-IDF + Email</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-green-400">
                        {stats.trained ? 'Trained ✓' : 'Untrained'}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>Built with Scikit-learn, Flask, and Next.js</p>
          <p className="mt-2">
            Model trained on 500 synthetic emails | Accuracy: {stats?.accuracy ? (stats.accuracy * 100).toFixed(1) + '%' : 'Loading...'}
          </p>
        </div>
      </div>
    </div>
  );
}
