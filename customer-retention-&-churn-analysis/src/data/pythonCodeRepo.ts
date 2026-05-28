/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CodeFile } from '../types';

export const pythonFiles: CodeFile[] = [
  {
    name: 'README.md',
    path: 'FUTURE_DS_02/README.md',
    language: 'markdown',
    content: `# Customer Retention & Churn Analysis Platform (FUTURE_DS_02)

This repository contains the complete, production-grade Data Science pipeline for predicting subscriber churn, building monthly signup cohort tables, and calculating recovery financial models.

## Repository Contents

*   \`data_generator.py\`: Seeds and generates a synthetic \`customer_churn_dataset.csv\` with realistic correlates.
*   \`data_cleaning.py\`: Performs ingestion, missing-value resolutions, type formatting, and feature engineering.
*   \`cohort_analysis.py\`: Implements pandas-based Cohort Analysis to output a monthly survival matrix and generates heatmaps.
*   \`predictive_model.py\`: Trains Scikit-Learn Logistic Regression and Random Forest Classifiers, printing reports, Confusion Matrices, and Feature Importance variables.
*   \`churn_modeling_report.ipynb\`: Full interactive Jupyter Notebook documenting the interactive pipeline.
*   \`requirements.txt\`: Python system requirements configuration.

## Setup Instructions

1.  Create and activate a clean virtual environment:
    \`\`\`bash
    python3 -m venv venv
    source venv/bin/activate
    \`\`\`

2.  Install required libraries:
    \`\`\`bash
    pip install -r requirements.txt
    \`\`\`

3.  Execute the combined processing pipeline:
    \`\`\`bash
    # Step A: Generate raw customer file
    python data_generator.py
    
    # Step B: Perform data cleaning & saving
    python data_cleaning.py
    
    # Step C: Generate Cohort Heatmap table
    python cohort_analysis.py
    
    # Step D: Train predictive Churn models
    python predictive_model.py
    \`\`\``
  },
  {
    name: 'requirements.txt',
    path: 'FUTURE_DS_02/requirements.txt',
    language: 'text',
    content: `pandas>=2.0.0
numpy>=1.24.0
scikit-learn>=1.3.0
matplotlib>=3.7.0
seaborn>=0.12.0
jupyter>=1.0.0`
  },
  {
    name: 'data_generator.py',
    path: 'FUTURE_DS_02/data_generator.py',
    language: 'python',
    content: `import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_synthetic_dataset(num_rows=1000, seed=42):
    np.random.seed(seed)
    
    # Baseline variables
    genders = ['Male', 'Female']
    subscription_types = ['Basic', 'Standard', 'Premium']
    payment_methods = ['Credit Card', 'Bank Transfer', 'PayPal', 'Electronic Check']
    usage_freqs = ['Low', 'Medium', 'High', 'Very High']
    
    # Cohort join date schedule from 12 months ago
    base_date = datetime(2026, 5, 28)
    start_date = base_date - timedelta(days=365)
    
    data = []
    
    for i in range(num_rows):
        cust_id = f"CUST-{10000+i}"
        gender = np.random.choice(genders)
        age = int(np.random.normal(38, 12))
        age = max(18, min(75, age))
        
        sub_type = np.random.choice(subscription_types, p=[0.45, 0.35, 0.20])
        
        # Charges depend on plan
        if sub_type == 'Basic':
            monthly_charges = np.random.randint(20, 41)
        elif sub_type == 'Standard':
            monthly_charges = np.random.randint(50, 81)
        else:
            monthly_charges = np.random.randint(90, 151)
            
        payment = np.random.choice(payment_methods, p=[0.35, 0.25, 0.20, 0.20])
        usage = np.random.choice(usage_freqs, p=[0.20, 0.30, 0.30, 0.20])
        tickets = np.random.poisson(1.5) if usage == 'Low' else np.random.poisson(0.8)
        
        # Calculate Churn Probability correlates
        prob = 0.15 # Baseline
        if sub_type == 'Basic': prob += 0.15
        if sub_type == 'Premium': prob -= 0.08
        if payment == 'Electronic Check': prob += 0.20
        if tickets >= 3: prob += 0.35
        if usage == 'Low': prob += 0.30
        if usage == 'Very High': prob -= 0.18
        if age > 50: prob -= 0.08
        if age < 25: prob += 0.08
        
        prob = max(0.01, min(0.99, prob))
        churn = 1 if np.random.rand() < prob else 0
        
        # Join date distribution
        months_ago = np.random.randint(1, 13)
        join_date = base_date - timedelta(days=months_ago * 30 + np.random.randint(1, 28))
        
        # Tenure
        max_tenure = max(1, (base_date - join_date).days // 30)
        tenure = max_tenure
        if churn == 1:
            tenure = np.random.randint(1, max_tenure + 1)
            
        total_spend = round(monthly_charges * tenure, 2)
        last_active = join_date + timedelta(days=tenure * 30) if churn == 1 else base_date
        
        data.append({
            'CustomerID': cust_id,
            'Gender': gender,
            'Age': age,
            'SubscriptionType': sub_type,
            'JoinDate': join_date.strftime('%Y-%m-%d'),
            'LastActiveDate': last_active.strftime('%Y-%m-%d'),
            'MonthlyCharges': monthly_charges,
            'TotalSpend': total_spend,
            'ChurnStatus': churn,
            'Tenure': tenure,
            'SupportTickets': tickets,
            'PaymentMethod': payment,
            'UsageFrequency': usage
        })
        
    df = pd.DataFrame(data)
    df.to_csv('customer_churn_dataset.csv', index=False)
    print(f"Successfully generated dataset with {num_rows} records.")

if __name__ == "__main__":
    generate_synthetic_dataset()`
  },
  {
    name: 'data_cleaning.py',
    path: 'FUTURE_DS_02/data_cleaning.py',
    language: 'python',
    content: `import pandas as pd
import numpy as np

def clean_and_prepare_data(file_path='customer_churn_dataset.csv'):
    # Ingestion
    print(f"Ingesting raw churn dataset from {file_path}...")
    df = pd.read_csv(file_path)
    
    # 1. Inspect missing values
    null_counts = df.isnull().sum()
    print("Null value distributions per feature:\\n", null_counts)
    
    # Fill any null values (if exist) with logical defaults
    df['SupportTickets'] = df['SupportTickets'].fillna(0)
    df['UsageFrequency'] = df['UsageFrequency'].fillna('Medium')
    
    # 2. Check and remove duplicate rows
    duplicate_count = df.duplicated().sum()
    if duplicate_count > 0:
        df = df.drop_duplicates()
        print(f"Removed {duplicate_count} duplicated rows.")
    
    # 3. Datatype representations conversion
    df['JoinDate'] = pd.to_datetime(df['JoinDate'])
    df['LastActiveDate'] = pd.to_datetime(df['LastActiveDate'])
    df['MonthlyCharges'] = df['MonthlyCharges'].astype(float)
    df['TotalSpend'] = df['TotalSpend'].astype(float)
    
    # 4. Handle Outlier charges via capping at 99th percentile if necessary
    cap_charges = df['MonthlyCharges'].quantile(0.99)
    df['MonthlyCharges'] = np.where(df['MonthlyCharges'] > cap_charges, cap_charges, df['MonthlyCharges'])
    
    # 5. Cohort Identification feature
    df['CohortMonth'] = df['JoinDate'].dt.to_period('M')
    
    # Save processed outcome
    clean_path = 'customer_churn_cleaned.csv'
    df.to_csv(clean_path, index=False)
    print(f"Ingestion completed. Prepared dataset saved at {clean_path}.")
    return df

if __name__ == "__main__":
    clean_and_prepare_data()`
  },
  {
    name: 'cohort_analysis.py',
    path: 'FUTURE_DS_02/cohort_analysis.py',
    language: 'python',
    content: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

def perform_cohort_retention(clean_file='customer_churn_cleaned.csv'):
    df = pd.read_csv(clean_file)
    df['JoinDate'] = pd.to_datetime(df['JoinDate'])
    
    # Establish Cohort identifier & age
    df['Cohort'] = df['JoinDate'].dt.to_period('M')
    
    # Determine reference study duration (limit cohorts up to May 2026)
    ref_date = pd.to_datetime('2026-05-28')
    
    df['MaxTenurePossible'] = ((ref_date.year - df['JoinDate'].dt.year) * 12 + 
                               (ref_date.month - df['JoinDate'].dt.month))
    
    # Calculate cohort groups size
    cohort_sizes = df.groupby('Cohort').size()
    
    cohort_months = sorted(df['Cohort'].unique())
    matrix_data = []
    
    for c in cohort_months:
        cohort_users = df[df['Cohort'] == c]
        size = len(cohort_users)
        
        # Row values representing month 0 to 12
        retention_row = [100.0]
        
        # Maximum age occurred
        join_dt = c.to_timestamp()
        max_occurred = (2026 - join_dt.year) * 12 + (5 - join_dt.month)
        
        for m in range(1, 13):
            if m > max_occurred:
                retention_row.append(np.nan)
                continue
                
            # Filter users in cohort whose tenure >= month index OR are retained
            retained_users = cohort_users[
                (cohort_users['ChurnStatus'] == 0) | 
                (cohort_users['Tenure'] >= m)
            ]
            pct = round((len(retained_users) / size) * 100, 1)
            retention_row.append(pct)
            
        matrix_data.append(retention_row)
        
    index_labels = [str(c) for c in cohort_months]
    columns = [f"M{i}" for i in range(13)]
    
    cohort_matrix = pd.DataFrame(matrix_data, index=index_labels, columns=columns)
    
    # Print tables
    print("--- Cohort Retention Percentages Matrix Table ---")
    print(cohort_matrix)
    
    # Plot Matplotlib Heatmap visual
    plt.figure(figsize=(12, 8))
    sns.heatmap(cohort_matrix, annot=True, fmt=".1f", cmap="YlGnBu", cbar_kws={'label': 'Retention Rate (%)'})
    plt.title('Customer Longevity Cohort Retention Heatmap (%)')
    plt.ylabel('Signup Month Cohort')
    plt.xlabel('Subscription Age Month')
    plt.savefig('cohort_retention_heatmap.png', dpi=300, bbox_inches='tight')
    print("Seaborn heatmap exported to 'cohort_retention_heatmap.png'.")

if __name__ == "__main__":
    perform_cohort_retention()`
  },
  {
    name: 'predictive_model.py',
    path: 'FUTURE_DS_02/predictive_model.py',
    language: 'python',
    content: `import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

def build_churn_predictor(clean_file='customer_churn_cleaned.csv'):
    df = pd.read_csv(clean_file)
    
    # Features selection
    categorical_features = ['Gender', 'SubscriptionType', 'PaymentMethod', 'UsageFrequency']
    numeric_features = ['Age', 'Tenure', 'MonthlyCharges', 'SupportTickets']
    
    X = df[categorical_features + numeric_features]
    y = df['ChurnStatus']
    
    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    
    # Process column transformers (One-Hot encode and Scale metrics)
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(drop='first'), categorical_features)
        ])
    
    # Model 1: Logistic Regression Pipeline
    lr_pipeline = Pipeline(steps=[('preprocessor', preprocessor),
                                  ('classifier', LogisticRegression(random_state=42))])
    
    # Model 2: Random Forest Pipeline
    rf_pipeline = Pipeline(steps=[('preprocessor', preprocessor),
                                  ('classifier', RandomForestClassifier(n_estimators=100, random_state=42))])
    
    # Fit Logistic Classifier
    lr_pipeline.fit(X_train, y_train)
    lr_preds = lr_pipeline.predict(X_test)
    print("=== LOGISTIC REGRESSION PERFORMANCE REPORT ===")
    print(f"Accuracy: {accuracy_score(y_test, lr_preds):.2%}")
    print(classification_report(y_test, lr_preds))
    
    # Fit Random Forest
    rf_pipeline.fit(X_train, y_train)
    rf_preds = rf_pipeline.predict(X_test)
    print("=== RANDOM FOREST PERFORMANCE REPORT ===")
    print(f"Accuracy: {accuracy_score(y_test, rf_preds):.2%}")
    print(classification_report(y_test, rf_preds))
    print("--- Validation Confusion Matrix ---\\n", confusion_matrix(y_test, rf_preds))
    
    # Extract Feature Importances from RF
    feature_names = numeric_features + list(rf_pipeline.named_steps['preprocessor']
                                            .named_transformers_['cat']
                                            .get_feature_names_out(categorical_features))
                                            
    importances = rf_pipeline.named_steps['classifier'].feature_importances_
    
    importance_df = pd.DataFrame({
        'Feature': feature_names,
        'ImportanceScore': importances
    }).sort_values(by='ImportanceScore', ascending=False)
    
    print("\\n=== RANDOM FOREST FEATURE IMPORTANCE ===")
    print(importance_df.head(6))

if __name__ == "__main__":
    build_churn_predictor()`
  }
];
