from flask import Flask
from flask_cors import CORS
from models import db, Restaurant, FoodListing, Charity, FoodPrediction, PickupRequest
from datetime import datetime, timedelta
import random
import os

# Create Flask app
app = Flask(__name__)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "..", "instance", "foodwaste.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['CORS_HEADERS'] = 'Content-Type'

# Initialize extensions
CORS(app)
db.init_app(app)

def init_database():
    """Create all tables and add sample data"""
    with app.app_context():
        db.create_all()
        print("✅ Database tables created!")
        
        if Restaurant.query.count() == 0:
            print("📝 Adding sample data...")
            
            # Sample restaurants
            restaurants = [
                Restaurant(name="Pizza Paradise", email="pizza@paradise.com", phone="555-0101", 
                          address="123 Main St", latitude=40.7128, longitude=-74.0060),
                Restaurant(name="Sushi Master", email="sushi@master.com", phone="555-0102",
                          address="456 Broadway", latitude=40.7138, longitude=-74.0070),
                Restaurant(name="Burger King", email="bk@burger.com", phone="555-0103",
                          address="789 Oak Ave", latitude=40.7148, longitude=-74.0080),
                Restaurant(name="Indian Spice", email="spice@indian.com", phone="555-0104",
                          address="321 Elm St", latitude=40.7118, longitude=-74.0050),
                Restaurant(name="Italian Bistro", email="italian@bistro.com", phone="555-0105",
                          address="654 Pine Rd", latitude=40.7158, longitude=-74.0090),
            ]
            
            for rest in restaurants:
                db.session.add(rest)
            
            # Sample charities
            charities = [
                Charity(name="City Food Bank", email="contact@cityfoodbank.org", phone="555-0201",
                       address="100 Charity Lane", latitude=40.7100, longitude=-74.0050),
                Charity(name="Helping Hands Mission", email="help@hands.org", phone="555-0202",
                       address="200 Hope Street", latitude=40.7160, longitude=-74.0100),
                Charity(name="Community Kitchen", email="ck@community.org", phone="555-0203",
                       address="300 Unity Blvd", latitude=40.7090, longitude=-74.0030),
            ]
            
            for charity in charities:
                db.session.add(charity)
            
            db.session.commit()
            
            # Sample food listings
            food_items = [
                FoodListing(restaurant_id=1, food_name="Margherita Pizza", quantity_kg=5.5,
                          description="Freshly made", expiry_time=datetime.now() + timedelta(hours=4)),
                FoodListing(restaurant_id=2, food_name="California Rolls", quantity_kg=3.2,
                          description="Various sushi rolls", expiry_time=datetime.now() + timedelta(hours=3)),
                FoodListing(restaurant_id=3, food_name="Cheeseburgers", quantity_kg=8.0,
                          description="10 burgers", expiry_time=datetime.now() + timedelta(hours=5)),
            ]
            
            for food in food_items:
                db.session.add(food)
            
            db.session.commit()
            print(f"✅ Added {len(restaurants)} restaurants, {len(charities)} charities")
        else:
            print("📊 Database already contains data")

def generate_historical_data(days=180):
    """Generate historical data for AI training"""
    with app.app_context():
        # Clear existing predictions
        FoodPrediction.query.delete()
        db.session.commit()
        
        start_date = datetime.now().date() - timedelta(days=days)
        
        for i in range(days):
            current_date = start_date + timedelta(days=i)
            day_of_week = current_date.weekday()
            
            # Realistic patterns
            if day_of_week >= 5:  # Weekend
                base_surplus = random.uniform(25, 55)
            else:  # Weekday
                base_surplus = random.uniform(10, 35)
            
            # Friday and Saturday spikes
            if day_of_week == 4:  # Friday
                base_surplus *= 1.2
            elif day_of_week == 5:  # Saturday
                base_surplus *= 1.5
            
            # Add random variation
            actual_surplus = base_surplus + random.uniform(-8, 12)
            actual_surplus = max(0, actual_surplus)
            
            # Holiday effect (every 45 days)
            is_holiday = (i % 45 == 0)
            if is_holiday:
                actual_surplus *= random.uniform(1.5, 2.5)
            
            prediction = FoodPrediction(
                date=current_date,
                predicted_surplus_kg=round(base_surplus, 2),
                actual_surplus_kg=round(actual_surplus, 2),
                day_of_week=day_of_week,
                is_weekend=(day_of_week >= 5),
                is_holiday=is_holiday
            )
            db.session.add(prediction)
        
        db.session.commit()
        print(f"✅ Generated {days} days of historical data")

if __name__ == '__main__':
    init_database()
    response = input("Generate historical data for AI training? (y/n): ")
    if response.lower() == 'y':
        try:
            days_input = input("Number of days (default 180): ").strip()
            days = int(days_input) if days_input else 180
            generate_historical_data(days)
        except ValueError:
            print("Invalid input. Using 180 days.")
            generate_historical_data(180)