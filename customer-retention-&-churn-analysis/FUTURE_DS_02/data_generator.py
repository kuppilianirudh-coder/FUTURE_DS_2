import pandas as pd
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
    generate_synthetic_dataset()
