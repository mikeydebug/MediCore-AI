from flask import Flask, request, jsonify
from flask_cors import CORS
from run_medical_agent import run_crew
import os
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/api/analyze', methods=['POST'])
def analyze_health():
    try:
        data = request.json
        date = data.get('date')
        
        if not date:
            return jsonify({"error": "Date is required"}), 400
            
        # Run the CrewAI agent
        result = run_crew(date)
        
        return jsonify({"result": result})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    try:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        file_path = os.path.join(script_dir, "blood_glucose_data.json")
        
        if os.path.exists(file_path):
            with open(file_path, "r") as f:
                data = json.load(f)
            # Convert to list of objects for frontend {date, value}
            history = [{"date": k, "value": v} for k, v in data.items()]
            # Sort by date
            history.sort(key=lambda x: x['date'])
            return jsonify(history)
        return jsonify([])
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/add-data', methods=['POST'])
def add_data():
    try:
        req_data = request.json
        date = req_data.get('date')
        value = req_data.get('value')
        
        if not date or value is None:
            return jsonify({"error": "Date and value are required"}), 400
            
        script_dir = os.path.dirname(os.path.abspath(__file__))
        file_path = os.path.join(script_dir, "blood_glucose_data.json")
        
        data = {}
        if os.path.exists(file_path):
            with open(file_path, "r") as f:
                data = json.load(f)
        
        data[date] = int(value)
        
        with open(file_path, "w") as f:
            json.dump(data, f, indent=2)
            
        return jsonify({"message": "Data added successfully", "date": date, "value": value})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
