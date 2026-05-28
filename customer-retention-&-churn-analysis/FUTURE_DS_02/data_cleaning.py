import pandas as pd
import numpy as np

def clean_and_prepare_data(file_path='customer_churn_dataset.csv'):
    # Ingestion
    print(f"Ingesting raw churn dataset from {file_path}...")
    df = pd.read_csv(file_path)
    
    # 1. Inspect missing values
    null_counts = df.isnull().sum()
    print("Null value distributions per feature:\n", null_counts)
    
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
    clean_and_prepare_data()
