import os
import sys
import json
import random
from crewai import Agent, Task, Crew, LLM
from crewai.tools import tool

# Set API keys
if not os.environ.get("GROQ_API_KEY"):
    os.environ["GROQ_API_KEY"] = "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"

# Function to Fetch Blood Glucose Data
@tool("Get Blood Glucose")
def get_blood_glucose(date: str):
    """Fetches blood glucose level for a given date. Input should be a date string like 'YYYY-MM-DD'."""
    print(f"DEBUG: Fetching blood glucose for {date}...")
    # Try to load data from local JSON file (acting as a database)
    try:
        # Get path relative to this script
        script_dir = os.path.dirname(os.path.abspath(__file__))
        file_path = os.path.join(script_dir, "blood_glucose_data.json")
        
        with open(file_path, "r") as f:
            data = json.load(f)
            if date in data:
                print(f"DEBUG: Found data for {date} in local database.")
                return f"Blood glucose level on {date}: {data[date]} mg/dL"
    except FileNotFoundError:
        print(f"DEBUG: Local database not found at {file_path}, skipping file read.")
    except Exception as e:
        print(f"DEBUG: Error reading local database: {e}")

    # Fallback: Generate realistic random data if not in file
    print(f"DEBUG: No specific data found for {date}. Generating realistic simulation data.")
    # Randomly generate a value between 70 (normal low) and 160 (elevated)
    simulated_glucose = random.randint(70, 160)
    return f"Blood glucose level on {date}: {simulated_glucose} mg/dL (Simulated)"


def run_crew(date: str):
    """
    Runs the medical agent crew for a specific date.
    Returns the final result string.
    """
    print(f"Starting Medical AI Agent for date: {date}...")
    
    # Initialize LLM
    try:
        llm = LLM(model="groq/llama-3.3-70b-versatile", temperature=0)
    except Exception as e:
        return f"Error initializing LLM: {e}"

    # Define Agents
    data_agent = Agent(
        role="Health Data Fetcher",
        goal="Retrieve real-time blood glucose data from the API.",
        backstory="An AI health assistant that monitors blood sugar levels.",
        allow_delegation=False,
        verbose=True,
        llm=llm,
        memory=True,
        max_iter=3,
        tools=[get_blood_glucose]
    )

    analysis_agent = Agent(
        role="Health Advisor",
        goal="Analyze blood glucose levels and provide recommendations.",
        backstory="A virtual AI doctor specialized in glucose monitoring and diabetes care.",
        verbose=True,
        llm=llm
    )

    # Define Tasks
    fetch_data_task = Task(
        description=f"Fetch blood glucose level for the date {date}. "
                    f"Use the provided function get_blood_glucose('{date}') to retrieve the data. "
                    "Report the glucose level as a string.",
        agent=data_agent,
        expected_output="A string containing the blood glucose level for the given date."
    )
    
    analyze_task = Task(
        description="Analyze the blood glucose levels retrieved in the previous task and give a health recommendation. "
                    "Consider normal glucose ranges (70-100 mg/dL fasting) and provide advice.",
        agent=analysis_agent,
        expected_output="A detailed health recommendation based on the blood glucose level analysis."
    )

    # Create Crew
    crew = Crew(
        agents=[data_agent, analysis_agent],
        tasks=[fetch_data_task, analyze_task],
        verbose=True
    )

    print("Kickoff Crew...")
    try:
        response = crew.kickoff()
        return str(response)
    except Exception as e:
        return f"Error executing crew: {e}"

if __name__ == "__main__":
    # Test run
    print(run_crew("2025-02-06"))
