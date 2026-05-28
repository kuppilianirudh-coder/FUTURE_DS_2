import pandas as pd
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
    print("--- Validation Confusion Matrix ---\n", confusion_matrix(y_test, rf_preds))
    
    # Extract Feature Importances from RF
    feature_names = numeric_features + list(rf_pipeline.named_steps['preprocessor']
                                            .named_transformers_['cat']
                                            .get_feature_names_out(categorical_features))
                                            
    importances = rf_pipeline.named_steps['classifier'].feature_importances_
    
    importance_df = pd.DataFrame({
        'Feature': feature_names,
        'ImportanceScore': importances
    }).sort_values(by='ImportanceScore', ascending=False)
    
    print("\n=== RANDOM FOREST FEATURE IMPORTANCE ===")
    print(importance_df.head(6))

if __name__ == "__main__":
    build_churn_predictor()
