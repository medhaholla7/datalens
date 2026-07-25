import pandas as pd
import numpy as np
from typing import Any

def analyse_dataframe(df: pd.DataFrame) -> dict[str, Any]:
    result = {}

    # Basic info
    result["shape"] = {"rows": df.shape[0], "columns": df.shape[1]}
    result["columns"] = list(df.columns)

    # Missing values
    missing = df.isnull().sum()
    result["missing_values"] = {
        col: int(missing[col]) for col in df.columns
    }

    # Data types
    result["dtypes"] = {col: str(df[col].dtype) for col in df.columns}

    # Summary statistics for numeric columns
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    result["numeric_summary"] = {}
    for col in numeric_cols:
        result["numeric_summary"][col] = {
            "mean": round(float(df[col].mean()), 4),
            "median": round(float(df[col].median()), 4),
            "std": round(float(df[col].std()), 4),
            "min": round(float(df[col].min()), 4),
            "max": round(float(df[col].max()), 4),
        }

    # Value counts for categorical columns
    categorical_cols = df.select_dtypes(include=["object"]).columns.tolist()
    result["categorical_summary"] = {}
    for col in categorical_cols:
        counts = df[col].value_counts().head(10)
        result["categorical_summary"][col] = {
            str(k): int(v) for k, v in counts.items()
        }

    # Correlation matrix for numeric columns
    if len(numeric_cols) > 1:
        corr = df[numeric_cols].corr().round(4)
        result["correlation"] = corr.to_dict()
    else:
        result["correlation"] = {}

    # Column distributions for numeric columns (histogram data)
    result["distributions"] = {}
    for col in numeric_cols:
        hist, bin_edges = np.histogram(df[col].dropna(), bins=10)
        result["distributions"][col] = {
            "counts": hist.tolist(),
            "bins": [round(float(b), 4) for b in bin_edges.tolist()]
        }

    return result