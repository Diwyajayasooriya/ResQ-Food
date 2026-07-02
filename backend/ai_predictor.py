import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
from datetime import datetime, timedelta
from models import db, FoodPrediction
import warnings
warnings.filterwarnings('ignore')

class FoodSurplusPredictor:
    def __init__(self, model_type='random_forest'):
        self.model_type = model_type
        self.model = None
        self.feature_columns = ['day_of_week', 'is_weekend', 'is_holiday']
        
    def prepare_features(self, df):
        df = df.copy()
        df['day_of_week'] = df['day_of_week']
        df['is_weekend'] = df['is_weekend'].astype(int)
        df['is_holiday'] = df['is_holiday'].astype(int)
        return df
    
    def train(self, restaurant_id=None):
        """Train the AI model"""
        # Query data directly without app_context
        query = FoodPrediction.query
        if restaurant_id:
            query = query.filter_by(restaurant_id=restaurant_id)
        
        data = query.all()
        
        if len(data) < 30:
            print(f"❌ Need at least 30 days. Have {len(data)} days")
            return False
        
        # Convert to DataFrame
        df = pd.DataFrame([{
            'actual_surplus_kg': d.actual_surplus_kg,
            'day_of_week': d.day_of_week,
            'is_weekend': d.is_weekend,
            'is_holiday': d.is_holiday
        } for d in data if d.actual_surplus_kg is not None])
        
        if len(df) < 30:
            print(f"❌ Not enough valid data. Have {len(df)} records")
            return False
        
        df = self.prepare_features(df)
        X = df[self.feature_columns]
        y = df['actual_surplus_kg']
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Train model
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        accuracy = max(0, (1 - (mae / y_test.mean())) * 100)
        
        print(f"🤖 AI Model Trained!")
        print(f"   Data points: {len(df)}")
        print(f"   Accuracy: {accuracy:.1f}%")
        print(f"   R² Score: {r2:.3f}")
        print(f"   Mean Absolute Error: {mae:.2f} kg")
        
        # Save model
        joblib.dump(self.model, 'food_surplus_model.pkl')
        return True
    
    def predict(self, target_date=None):
        """Predict surplus for a specific date"""
        if self.model is None:
            try:
                self.model = joblib.load('food_surplus_model.pkl')
                print("✅ Model loaded from file")
            except:
                print("❌ No trained model found. Train first!")
                return None
        
        if target_date is None:
            target_date = datetime.now() + timedelta(days=1)
        
        # Prepare features for prediction
        features = pd.DataFrame([{
            'day_of_week': target_date.weekday(),
            'is_weekend': 1 if target_date.weekday() >= 5 else 0,
            'is_holiday': 0  # You could add logic to detect holidays
        }])
        
        # Make prediction
        prediction = self.model.predict(features)[0]
        prediction = max(0, prediction)  # No negative surplus
        
        # Generate recommendation
        if prediction > 40:
            recommendation = "🚨 High surplus expected! Schedule 2 pickups today"
            confidence = "high"
            peak_hours = "11:00 AM - 2:00 PM"
        elif prediction > 20:
            recommendation = "⚠️ Moderate surplus - Schedule 1 pickup in morning"
            confidence = "medium"
            peak_hours = "1:00 PM - 3:00 PM"
        elif prediction > 10:
            recommendation = "✅ Low surplus - Regular schedule fine"
            confidence = "low"
            peak_hours = "Flexible"
        else:
            recommendation = "💚 Minimal waste expected today"
            confidence = "very_low"
            peak_hours = "No pickup needed"
        
        return {
            'date': target_date.date().isoformat(),
            'predicted_surplus_kg': round(prediction, 2),
            'confidence': confidence,
            'recommendation': recommendation,
            'peak_hours': peak_hours
        }
    
    def predict_weekly(self):
        """Predict for next 7 days"""
        predictions = []
        for i in range(1, 8):
            target_date = datetime.now() + timedelta(days=i)
            pred = self.predict(target_date)
            if pred:
                predictions.append(pred)
        return predictions

# Main execution
if __name__ == '__main__':
    from database import app
    
    print("=" * 50)
    print("🍽️ AI Food Surplus Predictor")
    print("=" * 50)
    
    # Create app context for database access
    with app.app_context():
        # Create predictor
        predictor = FoodSurplusPredictor()
        
        # Train the model
        print("\n📊 Training AI model on historical data...")
        success = predictor.train()
        
        if success:
            print("\n🔮 Making predictions...")
            
            # Predict for tomorrow
            tomorrow_pred = predictor.predict()
            print(f"\n📅 Tomorrow's Prediction:")
            print(f"   Date: {tomorrow_pred['date']}")
            print(f"   Surplus: {tomorrow_pred['predicted_surplus_kg']} kg")
            print(f"   Confidence: {tomorrow_pred['confidence']}")
            print(f"   Recommendation: {tomorrow_pred['recommendation']}")
            print(f"   Peak hours: {tomorrow_pred['peak_hours']}")
            
            # Weekly forecast
            print(f"\n📆 Weekly Forecast:")
            weekly = predictor.predict_weekly()
            for day_pred in weekly:
                print(f"   {day_pred['date']}: {day_pred['predicted_surplus_kg']} kg")
        else:
            print("\n❌ Training failed. Make sure you have historical data.")
            print("   Run: python database.py and generate data first")