from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import io
import boto3
import uuid
from datetime import datetime
from app.analysis import analyse_dataframe
from app.config import settings

app = FastAPI(title="DataLens API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_s3_client():
    if settings.AWS_ACCESS_KEY_ID:
        return boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
        )
    return None

@app.get("/")
def root():
    return {"message": "DataLens API is running"}

@app.get("/health")
def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File too large. Maximum size is {settings.MAX_FILE_SIZE_MB}MB")
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse CSV: {str(e)}")
    if df.empty:
        raise HTTPException(status_code=400, detail="CSV file is empty")
    file_id = str(uuid.uuid4())
    s3_url = None
    s3 = get_s3_client()
    if s3:
        try:
            key = f"uploads/{file_id}/{file.filename}"
            s3.put_object(Bucket=settings.S3_BUCKET_NAME, Key=key, Body=content, ContentType="text/csv")
            s3_url = f"s3://{settings.S3_BUCKET_NAME}/{key}"
        except Exception as e:
            print(f"S3 upload failed: {e}")
    try:
        analysis = analyse_dataframe(df)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
    return {"file_id": file_id, "filename": file.filename, "s3_url": s3_url, "analysis": analysis}

@app.get("/sample")
def get_sample_data():
    import numpy as np
    np.random.seed(42)
    df = pd.DataFrame({
        "age": np.random.randint(18, 65, 100),
        "salary": np.random.randint(30000, 150000, 100),
        "experience": np.random.randint(0, 40, 100),
        "department": np.random.choice(["Engineering", "Marketing", "Sales", "HR"], 100),
        "satisfaction": np.random.uniform(1, 5, 100).round(2),
    })
    analysis = analyse_dataframe(df)
    return {"file_id": "sample", "filename": "sample_data.csv", "s3_url": None, "analysis": analysis}
