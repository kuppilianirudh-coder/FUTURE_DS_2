import pandas as pd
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
    perform_cohort_retention()
