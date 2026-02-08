# 🏥 MediCore AI - Intelligent Health Assistant

> **Winner-Ready Hackathon Project**: A cutting-edge AI-powered health monitoring system that combines advanced machine learning with modern web technologies to provide personalized medical insights.

![MediCore AI Dashboard](https://img.shields.io/badge/Status-Production%20Ready-success?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11+-blue?style=for-the-badge&logo=python)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react)
![AI Powered](https://img.shields.io/badge/AI-Powered-purple?style=for-the-badge)

---

## 🌟 What Makes This Special?

MediCore AI isn't just another health app—it's a **proactive AI companion** that:
- 🤖 Uses **multi-agent AI** (CrewAI) to analyze your health data like a real medical team
- 📊 Visualizes trends with **interactive charts** for instant insights
- 🚨 **Automatically detects** dangerous health patterns and alerts you
- 🎙️ Understands **voice commands** for hands-free operation
- 💎 Features a **premium glassmorphism UI** that looks stunning

---

## 🎯 Core Features

### 1. **AI-Powered Health Analysis**
- Multi-agent system with specialized roles (Data Fetcher + Medical Analyst)
- Powered by **Llama-3.3-70B** via Groq for lightning-fast inference
- Generates personalized health recommendations based on your specific data

### 2. **Interactive Trend Visualization**
- Beautiful line charts showing glucose levels over time
- Instant pattern recognition (spikes, drops, averages)
- Responsive design that works on all devices

### 3. **Proactive Alert System** 🚨
- Automatically scans your health history on every login
- Displays urgent warnings if dangerous levels are detected (>140 mg/dL)
- Color-coded alerts with actionable advice

### 4. **Voice Interaction** 🎙️
- Speak dates instead of typing: *"Analyze February 6th"*
- Uses browser's native Speech Recognition API
- Visual feedback when listening

### 5. **Manual Data Entry**
- Add your daily readings with a sleek modal interface
- Real-time graph updates
- Data persists in local JSON database

### 6. **Statistics Dashboard** 📊
- 4 beautiful metric cards showing: Average, Peak, Lowest, Safe Days %
- Color-coded for instant understanding
- Real-time calculations from all your data

### 7. **Smart Insights** 🧠
- AI-powered pattern detection: "You spike on Mondays"
- Day-of-week trend analysis
- Weekly trend tracking (improving vs. worsening)

### 8. **Calendar Heatmap** 📅
- Visual activity calendar with color-coded days
- Green = Normal (70-140), Orange = Low (<90), Red = High (>140)
- Glowing effects and pulsing animation on high-risk days
- Interactive legend for easy understanding

### 9. **Email Sharing** 📧
- One-click sharing of AI reports via email
- Pre-filled subject and body
- Share insights with doctors or family

### 10. **Image Export** 📥
- Download entire dashboard as high-quality PNG
- Perfect for sharing progress on social media
- 2x resolution for crisp images

### 11. **Premium UI/UX**
- **Glassmorphism** design with blur effects and transparency
- **Markdown-formatted** AI reports with headers, lists, and emphasis
- Custom fonts (Outfit, Inter) for professional typography
- Smooth animations with Framer Motion

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    USER INTERFACE                        │
│              (React + Vite + TailwindCSS)               │
│   - Glassmorphism UI   - Voice Input   - Charts        │
└──────────────────┬──────────────────────────────────────┘
                   │ HTTP/REST API
┌──────────────────▼──────────────────────────────────────┐
│                  FLASK BACKEND                           │
│              (Python 3.11 + Flask-CORS)                 │
│   /api/analyze  │  /api/history  │  /api/add-data      │
└──────────────────┬──────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────┐
│              AI AGENT SYSTEM (CrewAI)                    │
│                                                          │
│  ┌─────────────────┐      ┌──────────────────────┐     │
│  │  Data Agent     │─────▶│  Medical Analyst     │     │
│  │  (Fetches data) │      │  (Generates advice)  │     │
│  └─────────────────┘      └──────────────────────┘     │
│                                                          │
│              Powered by Groq (Llama-3.3-70B)            │
└──────────────────┬──────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────┐
│            LOCAL DATA STORAGE                            │
│         (blood_glucose_data.json)                       │
│   - Historical readings   - User-added data             │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.11+** (for AI backend)
- **Node.js 18+** (for React frontend)
- **Groq API Key** ([Get one free here](https://console.groq.com))

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd AI\ Medicore
```

2. **Set up the Backend**
```bash
# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install crewai groq flask flask-cors

# Set your Groq API key (already in the code, or use env variable)
export GROQ_API_KEY="your_api_key_here"
```

3. **Set up the Frontend**
```bash
cd frontend
npm install
```

4. **Run the Application**

**Terminal 1 (Backend):**
```bash
cd backend
../.venv/bin/python app.py
# Server runs on http://localhost:5001
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5174
```

5. **Open your browser** → `http://localhost:5174`

---

## 📖 How to Use

### Adding Your Daily Reading
1. Click the **"+ Add Reading"** button (top-right)
2. Select today's date
3. Enter your glucose level (mg/dL)
4. Click **"Save Reading"**
5. Watch the graph update in real-time!

### Getting AI Analysis
1. Select a date from the calendar
2. Click **"Analyze"** (or use the 🎤 mic button to speak the date)
3. Wait for the AI to process (~5-10 seconds)
4. Read the personalized health report

### Understanding Alerts
- If any reading exceeds **140 mg/dL**, you'll see a red alert modal on page load
- The alert lists all high-risk dates
- Click **"I Understand"** to dismiss

---

## 🎨 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + Vite | Fast, modern UI framework |
| **Styling** | Custom CSS + Glassmorphism | Premium visual design |
| **Charts** | Recharts | Interactive data visualization |
| **Animations** | Framer Motion | Smooth transitions |
| **Markdown** | react-markdown | Rich text formatting |
| **Backend** | Flask (Python) | RESTful API server |
| **AI Framework** | CrewAI | Multi-agent orchestration |
| **LLM** | Groq (Llama-3.3-70B) | Fast AI inference |
| **Database** | JSON file | Lightweight data storage |

---

## 🏆 Hackathon Winning Features

### What Sets This Apart:
1. **Real AI, Not Fake**: Uses actual LLM (Llama-3.3) with multi-agent system
2. **Proactive, Not Reactive**: Alerts you *before* you ask
3. **Voice-First**: Accessibility through speech recognition
4. **Beautiful Design**: Not a typical "developer UI"
5. **Full-Stack**: Complete end-to-end solution
6. **No External APIs**: Works offline (except for AI inference)

### Demo Script for Judges:
```
1. "Watch this—I'll add today's reading..." [Add 180 mg/dL]
2. "Now refresh the page..." [Alert modal appears!]
3. "Let me analyze a past date using my voice..." [Click mic, speak]
4. "See how the AI gives personalized advice..." [Show markdown report]
5. "And here's the trend over time..." [Point to graph]
```

---

## 🔮 Future Enhancements (Post-Hackathon)

### Easy Wins:
- [ ] **Export to PDF**: Download AI reports as PDF
- [ ] **Email Alerts**: Send warnings to user's email
- [ ] **Dark/Light Mode Toggle**: User preference
- [ ] **Multi-User Support**: Family accounts

### Advanced Features:
- [ ] **Predictive Analytics**: ML model to forecast future levels
- [ ] **Meal Tracking**: Correlate food with glucose spikes
- [ ] **Wearable Integration**: Sync with Fitbit/Apple Watch
- [ ] **Telemedicine**: Video call with real doctors
- [ ] **Blockchain**: Immutable health records

---

## 📁 Project Structure

```
AI Medicore/
├── backend/
│   ├── app.py                    # Flask API server
│   ├── run_medical_agent.py      # CrewAI agent logic
│   └── blood_glucose_data.json   # Health data storage
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main React component (600+ lines)
│   │   └── index.css             # Premium glassmorphism styles
│   ├── package.json
│   └── vite.config.js
├── .venv/                        # Python virtual environment
├── Custom_Medical_AI_Agent.ipynb # Original Jupyter notebook
├── README.md                     # This file
└── run.sh                        # Helper script
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check Python version
python3 --version  # Should be 3.11+

# Reinstall dependencies
pip install --upgrade crewai groq flask flask-cors
```

### Frontend shows "Failed to connect"
- Ensure backend is running on port 5001
- Check browser console for CORS errors
- Verify `http://localhost:5001/api/health` returns `{"status": "healthy"}`

### Voice input not working
- Grant microphone permission in browser
- Use Chrome/Edge (best support for Speech Recognition)
- Check browser console for errors

---

## 📜 License

MIT License - Feel free to use this for your hackathon, portfolio, or startup!

---

## 👨‍💻 Author

**Mayank Soni** - Built with passion for healthcare innovation 🏥

*Hackathon-ready project showcasing full-stack development, AI integration, and modern web design*

---

## 🙏 Acknowledgments

- **CrewAI** for the multi-agent framework
- **Groq** for blazing-fast LLM inference
- **Recharts** for beautiful data visualization
- **Lucide** for premium icons

---

## ⭐ Star This Repo!

If this project helped you win your hackathon or inspired your next idea, give it a star! ⭐

---

**Built with ❤️ by Mayank Soni for the future of healthcare**
