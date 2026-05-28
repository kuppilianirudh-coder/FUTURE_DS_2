# Customer Retention & Churn Analysis Platform (FUTURE_DS_02)

This repository contains the complete, production-grade Data Science pipeline for predicting subscriber churn, building monthly signup cohort tables, and calculating recovery financial models.

## Repository Contents

*   `data_generator.py`: Seeds and generates a synthetic `customer_churn_dataset.csv` with realistic correlates.
*   `data_cleaning.py`: Performs ingestion, missing-value resolutions, type formatting, and feature engineering.
*   `cohort_analysis.py`: Implements pandas-based Cohort Analysis to output a monthly survival matrix and generates heatmaps.
*   `predictive_model.py`: Trains Scikit-Learn Logistic Regression and Random Forest Classifiers, printing reports, Confusion Matrices, and Feature Importance variables.
*   `requirements.txt`: Python system requirements configuration.

## Setup Instructions

1.  Create and activate a clean virtual environment:
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```

2.  Install required libraries:
    ```bash
    pip install -r requirements.txt
    ```

3.  Execute the combined processing pipeline:
    ```bash
    # Step A: Generate raw customer file
    python data_generator.py
    
    # Step B: Perform data cleaning & saving
    python data_cleaning.py
    
    # Step C: Generate Cohort Heatmap table
    python cohort_analysis.py
    
    # Step D: Train predictive Churn models
    python predictive_model.py
    ```
