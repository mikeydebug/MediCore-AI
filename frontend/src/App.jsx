import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Calendar, ExternalLink, HeartPulse, Plus, TrendingUp, X, Mic, AlertTriangle, Mail, Download, Share2, BarChart3, Brain } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ReactMarkdown from 'react-markdown';
import CalendarHeatmap from 'react-calendar-heatmap';
import html2canvas from 'html2canvas';
import 'react-calendar-heatmap/dist/styles.css';
import './index.css';

function App() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [highRiskDates, setHighRiskDates] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [insights, setInsights] = useState([]);

  // New Data State
  const [newDataDate, setNewDataDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDataValue, setNewDataValue] = useState('');

  // Calculate Statistics
  const calculateStatistics = (data) => {
    if (!data || data.length === 0) return null;

    const values = data.map(d => d.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const safeCount = values.filter(v => v >= 70 && v <= 140).length;
    const safePercentage = (safeCount / values.length) * 100;

    return {
      average: Math.round(avg),
      min,
      max,
      totalDays: data.length,
      safeDays: safeCount,
      safePercentage: Math.round(safePercentage)
    };
  };

  // Analyze Patterns (Day of Week)
  const analyzePatterns = (data) => {
    if (!data || data.length === 0) return [];

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayAverages = {};

    data.forEach(item => {
      const dayOfWeek = new Date(item.date).getDay();
      const dayName = dayNames[dayOfWeek];

      if (!dayAverages[dayName]) {
        dayAverages[dayName] = { total: 0, count: 0 };
      }
      dayAverages[dayName].total += item.value;
      dayAverages[dayName].count += 1;
    });

    const insights = [];
    Object.keys(dayAverages).forEach(day => {
      const avg = dayAverages[day].total / dayAverages[day].count;
      if (avg > 130) {
        insights.push(`You tend to have higher glucose on ${day}s (avg: ${Math.round(avg)} mg/dL)`);
      } else if (avg < 90) {
        insights.push(`Your glucose is typically lower on ${day}s (avg: ${Math.round(avg)} mg/dL)`);
      }
    });

    // Check for recent trends
    if (data.length >= 7) {
      const recent = data.slice(-7).map(d => d.value);
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const overall = values => values.reduce((a, b) => a + b, 0) / values.length;
      const overallAvg = overall(data.map(d => d.value));

      if (recentAvg > overallAvg + 10) {
        insights.push(`⚠️ Your levels have been trending higher this week`);
      } else if (recentAvg < overallAvg - 10) {
        insights.push(`✅ Your levels have been improving this week`);
      }
    }

    return insights;
  };

  // Share via Email
  const shareViaEmail = () => {
    if (!result) return;

    const subject = encodeURIComponent('My MediCore AI Health Report');
    const body = encodeURIComponent(`Here's my health analysis from MediCore AI:\n\n${result}\n\nGenerated on ${new Date().toLocaleDateString()}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  // Generate Shareable Image
  const generateShareableImage = async () => {
    const element = document.getElementById('dashboard-container');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#0f172a',
        scale: 2
      });

      const link = document.createElement('a');
      link.download = `medicore-progress-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (err) {
      console.error('Failed to generate image:', err);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/history');
      setHistory(response.data);
      checkHighRisk(response.data);
      setStatistics(calculateStatistics(response.data));
      setInsights(analyzePatterns(response.data));
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const checkHighRisk = (data) => {
    const highValues = data.filter(item => item.value > 140);
    if (highValues.length > 0) {
      setHighRiskDates(highValues);
      setShowAlertModal(true);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError(null);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log('Voice input:', transcript);

      const dateMatch = transcript.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (dateMatch) {
        setDate(dateMatch[0]);
      } else {
        try {
          const parsedDate = new Date(transcript);
          if (!isNaN(parsedDate.getTime())) {
            setDate(parsedDate.toISOString().split('T')[0]);
          } else {
            setVoiceError('Could not understand date. Please try again.');
          }
        } catch (e) {
          setVoiceError('Could not understand date. Please try again.');
        }
      }
    };

    recognition.onerror = (event) => {
      setVoiceError('Voice recognition error: ' + event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5001/api/analyze', {
        date: date
      });
      setResult(response.data.result);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to connect to the Medical AI Agent. Is the backend running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddData = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/add-data', {
        date: newDataDate,
        value: newDataValue
      });
      await fetchHistory();
      setShowAddModal(false);
      setNewDataValue('');
      setDate(newDataDate);
    } catch (err) {
      alert("Failed to add data: " + err.message);
    }
  };

  // Prepare heatmap data - react-calendar-heatmap expects specific format
  const heatmapData = history.map(item => {
    // Parse the date string to ensure it's valid
    const dateObj = new Date(item.date + 'T00:00:00');
    return {
      date: dateObj,
      count: item.value
    };
  });

  return (
    <div id="dashboard-container" className="container" style={{ maxWidth: '1400px', width: '100%', padding: '20px', margin: '0 auto' }}>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ padding: '30px', marginBottom: '30px', textAlign: 'center', position: 'relative' }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '15px' }}>
          <div style={{ background: 'rgba(14, 165, 233, 0.2)', padding: '15px', borderRadius: '50%' }}>
            <HeartPulse size={48} color="#0ea5e9" />
          </div>
        </div>
        <h1 style={{ fontSize: '3rem', margin: '0 0 10px 0', textShadow: '0 0 20px rgba(14, 165, 233, 0.3)', fontFamily: 'Outfit, sans-serif' }}>
          MediCore <span style={{ color: '#0ea5e9' }}>AI</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem' }}>
          Your Personal Intelligent Health Assistant
        </p>

        <div style={{ position: 'absolute', top: '30px', right: '30px', display: 'flex', gap: '10px' }}>
          <button
            onClick={generateShareableImage}
            className="btn-primary"
            style={{ padding: '10px 15px', fontSize: '0.9rem' }}
            title="Download Progress Image"
          >
            <Download size={18} style={{ marginRight: '5px' }} /> Share
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
            style={{ padding: '10px 15px', fontSize: '0.9rem' }}
          >
            <Plus size={18} style={{ marginRight: '5px' }} /> Add Reading
          </button>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      {statistics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}
        >
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <BarChart3 size={32} color="#10b981" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{statistics.average}</div>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Average mg/dL</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <TrendingUp size={32} color="#3b82f6" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{statistics.max}</div>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Peak Level</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <Activity size={32} color="#f59e0b" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{statistics.min}</div>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Lowest Level</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <HeartPulse size={32} color="#8b5cf6" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>{statistics.safePercentage}%</div>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{statistics.safeDays}/{statistics.totalDays} Safe Days</div>
          </div>
        </motion.div>
      )}

      {/* Smart Insights */}
      {insights.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: '20px', marginBottom: '30px' }}
        >
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0, color: '#8b5cf6' }}>
            <Brain size={24} /> Smart Insights
          </h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1' }}>
            {insights.map((insight, idx) => (
              <li key={idx} style={{ marginBottom: '8px' }}>{insight}</li>
            ))}
          </ul>
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card"
            style={{ padding: '30px' }}
          >
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0 }}>
              <Calendar size={24} color="#10b981" />
              Analyze Health Data
            </h2>

            <div style={{ marginTop: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Select Date</label>
              <div style={{ display: 'flex', gap: '15px' }}>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button
                  onClick={handleVoiceInput}
                  disabled={isListening}
                  className="btn-primary"
                  style={{ minWidth: '50px', padding: '12px', background: isListening ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #10b981, #059669)' }}
                  title="Voice input"
                >
                  <Mic size={18} />
                </button>
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="btn-primary"
                  style={{ minWidth: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  {loading ? (
                    <div className="loading-spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                  ) : (
                    <>
                      Analyze <ExternalLink size={18} />
                    </>
                  )}
                </button>
              </div>
              {voiceError && (
                <p style={{ color: '#ef4444', fontSize: '0.9rem', marginTop: '8px' }}>{voiceError}</p>
              )}
              {isListening && (
                <p style={{ color: '#10b981', fontSize: '0.9rem', marginTop: '8px' }}>🎤 Listening...</p>
              )}
            </div>
          </motion.div>

          {/* Trend Graph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card"
            style={{ padding: '30px', flex: 1, minHeight: '300px' }}
          >
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0, marginBottom: '20px' }}>
              <TrendingUp size={24} color="#f59e0b" />
              Glucose Trends
            </h2>
            <div style={{ width: '100%', height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#0ea5e9" strokeWidth={3} dot={{ fill: '#0ea5e9', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card"
            style={{ padding: '30px' }}
          >
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0, marginBottom: '20px' }}>
              <Calendar size={24} color="#8b5cf6" />
              Activity Calendar
            </h2>
            <CalendarHeatmap
              startDate={new Date('2025-01-01')}
              endDate={new Date('2025-02-28')}
              values={heatmapData}
              classForValue={(value) => {
                if (!value) return 'color-empty';
                if (value.count < 90) return 'color-low';
                if (value.count <= 140) return 'color-normal';
                return 'color-high';
              }}
              tooltipDataAttrs={(value) => {
                return {
                  'data-tip': value.date ? `${value.date}: ${value.count} mg/dL` : 'No data'
                };
              }}
            />

            {/* Legend */}
            <div style={{ display: 'flex', gap: '20px', marginTop: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', backgroundColor: 'rgba(30, 41, 59, 0.3)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '3px' }}></div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No Data</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', backgroundColor: '#f59e0b', borderRadius: '3px', boxShadow: '0 0 6px rgba(245, 158, 11, 0.5)' }}></div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Low (&lt;90)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', backgroundColor: '#10b981', borderRadius: '3px', boxShadow: '0 0 6px rgba(16, 185, 129, 0.5)' }}></div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Normal (70-140)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', backgroundColor: '#ef4444', borderRadius: '3px', boxShadow: '0 0 6px rgba(239, 68, 68, 0.5)' }}></div>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>High (&gt;140)</span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Right Column: AI Results */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass-card"
                style={{ padding: '20px', borderLeft: '4px solid #ef4444', background: 'rgba(239, 68, 68, 0.1)' }}
              >
                <h3 style={{ color: '#ef4444', margin: '0 0 5px 0' }}>Error</h3>
                <p style={{ margin: 0 }}>{error}</p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card"
                style={{ padding: '30px', height: '100%' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', marginBottom: '20px' }}>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#0ea5e9' }}>
                    <Activity size={24} />
                    AI Analysis Report
                  </h2>
                  <button
                    onClick={shareViaEmail}
                    className="btn-primary"
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    title="Share via Email"
                  >
                    <Mail size={16} style={{ marginRight: '5px' }} /> Email
                  </button>
                </div>
                <div className="markdown-content" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card"
                style={{ padding: '30px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#64748b' }}
              >
                <Activity size={64} style={{ opacity: 0.2, marginBottom: '20px' }} />
                <p>Select a date and click analyze to generate a report.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Add Data Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card"
              style={{ padding: '30px', width: '100%', maxWidth: '400px', position: 'relative', background: '#0f172a' }}
            >
              <button
                onClick={() => setShowAddModal(false)}
                style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>

              <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#f8fafc' }}>Add New Reading</h2>

              <form onSubmit={handleAddData}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Date</label>
                  <input
                    type="date"
                    required
                    value={newDataDate}
                    onChange={(e) => setNewDataDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div style={{ marginBottom: '25px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#94a3b8' }}>Glucose Level (mg/dL)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 110"
                    value={newDataValue}
                    onChange={(e) => setNewDataValue(e.target.value)}
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                  Save Reading
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* High Risk Alert Modal */}
      <AnimatePresence>
        {showAlertModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1001 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card"
              style={{ padding: '30px', width: '100%', maxWidth: '500px', position: 'relative', background: '#0f172a', borderLeft: '4px solid #ef4444' }}
            >
              <button
                onClick={() => setShowAlertModal(false)}
                style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '50%' }}>
                  <AlertTriangle size={32} color="#ef4444" />
                </div>
                <h2 style={{ margin: 0, color: '#ef4444' }}>High Glucose Alert</h2>
              </div>

              <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '15px' }}>
                We detected {highRiskDates.length} reading{highRiskDates.length > 1 ? 's' : ''} with elevated glucose levels ({'>'}140 mg/dL):
              </p>

              <ul style={{ color: '#94a3b8', marginBottom: '20px' }}>
                {highRiskDates.slice(0, 3).map((item, idx) => (
                  <li key={idx} style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#ef4444' }}>{item.date}</strong>: {item.value} mg/dL
                  </li>
                ))}
                {highRiskDates.length > 3 && (
                  <li style={{ color: '#64748b' }}>...and {highRiskDates.length - 3} more</li>
                )}
              </ul>

              <p style={{ color: '#f59e0b', fontSize: '0.95rem', background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '8px' }}>
                ⚠️ Consider consulting with a healthcare professional if you notice persistent high readings.
              </p>

              <button
                onClick={() => setShowAlertModal(false)}
                className="btn-primary"
                style={{ width: '100%', marginTop: '15px' }}
              >
                I Understand
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
