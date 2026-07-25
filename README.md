# DataLens — CSV Data Analysis Web App

A full stack web application that allows users to upload CSV files and instantly get detailed statistical analysis and interactive visualisations.

## Tech Stack

**Frontend:** React, TypeScript, Recharts, Vite  
**Backend:** Python, FastAPI, Pandas, NumPy  
**Cloud:** AWS S3 (file storage), AWS Lambda (serverless deployment)  
**Tools:** Git, Docker, uvicorn  

## Features

- Upload any CSV file (up to 10MB)
- Automatic statistical analysis — mean, median, std dev, min, max
- Interactive distribution charts for numeric columns
- Categorical column breakdown with bar charts
- Missing value detection across all columns
- Correlation matrix for numeric features
- AWS S3 integration for file storage
- Sample dataset for instant demo

## Architecture
## Running Locally

### Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn python-multipart pandas numpy boto3 python-dotenv
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Health check |
| GET | /health | Server status |
| POST | /upload | Upload and analyse CSV |
| GET | /sample | Get sample analysis |

## Screenshots

Upload a CSV file and get instant analysis including summary statistics, distribution charts, and missing value detection.
