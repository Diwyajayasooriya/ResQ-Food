from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'restaurant' or 'charity'
    address = db.Column(db.String(200))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_approved = db.Column(db.Boolean, default=True)
    
    # Restaurant specific
    restaurant_type = db.Column(db.String(50))
    opening_hours = db.Column(db.String(200))
    
    # Charity specific
    charity_registration = db.Column(db.String(50))
    mission_statement = db.Column(db.Text)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'phone': self.phone,
            'address': self.address,
            'restaurant_type': self.restaurant_type if self.role == 'restaurant' else None,
            'charity_registration': self.charity_registration if self.role == 'charity' else None
        }


class Restaurant(db.Model):
    __tablename__ = 'restaurants'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(200))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    food_listings = db.relationship('FoodListing', backref='restaurant', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude
        }


class FoodListing(db.Model):
    __tablename__ = 'food_listings'
    
    id = db.Column(db.Integer, primary_key=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('restaurants.id'), nullable=False)
    food_name = db.Column(db.String(100), nullable=False)
    quantity_kg = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)
    expiry_time = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='available')
    claimed_by = db.Column(db.String(100))
    claimed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        now = datetime.utcnow()
        hours_left = (self.expiry_time - now).total_seconds() / 3600 if self.expiry_time > now else 0
        
        return {
            'id': self.id,
            'restaurant_id': self.restaurant_id,
            'restaurant_name': self.restaurant.name if self.restaurant else 'Unknown',
            'food_name': self.food_name,
            'quantity_kg': self.quantity_kg,
            'description': self.description,
            'expiry_time': self.expiry_time.isoformat(),
            'hours_left': round(hours_left, 1),
            'status': self.status,
            'claimed_by': self.claimed_by,
            'created_at': self.created_at.isoformat()
        }


class Charity(db.Model):
    __tablename__ = 'charities'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(200))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude
        }


class FoodPrediction(db.Model):
    __tablename__ = 'food_predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('restaurants.id'))
    date = db.Column(db.Date, nullable=False)
    predicted_surplus_kg = db.Column(db.Float)
    actual_surplus_kg = db.Column(db.Float)
    day_of_week = db.Column(db.Integer)
    is_weekend = db.Column(db.Boolean)
    is_holiday = db.Column(db.Boolean)


class PickupRequest(db.Model):
    __tablename__ = 'pickup_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    food_listing_id = db.Column(db.Integer, db.ForeignKey('food_listings.id'), nullable=False)
    charity_id = db.Column(db.Integer, db.ForeignKey('charities.id'), nullable=False)
    requested_at = db.Column(db.DateTime, default=datetime.utcnow)
    scheduled_time = db.Column(db.DateTime)
    status = db.Column(db.String(20), default='pending')
    volunteer_name = db.Column(db.String(100))
    
    food_listing = db.relationship('FoodListing')
    charity = db.relationship('Charity', foreign_keys=[charity_id])

class FoodItem(db.Model):
    # ... existing fields ...
    quantity_type = db.Column(db.String(10), default='kg')  # 'kg' or 'pieces'

class FoodItem(db.Model):
    __tablename__ = 'food_items'
    
    id = db.Column(db.Integer, primary_key=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    food_name = db.Column(db.String(100), nullable=False)
    emoji = db.Column(db.String(10), default='🍽️')  # ADD THIS LINE
    quantity_type = db.Column(db.String(10), default='kg')
    quantity_kg = db.Column(db.Float, nullable=False)
    description = db.Column(db.Text)
    expiry_time = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='available')
    
    restaurant = db.relationship('User', foreign_keys=[restaurant_id])
    
    def to_dict(self):
        now = datetime.utcnow()
        hours_left = (self.expiry_time - now).total_seconds() / 3600 if self.expiry_time > now else 0
        
        return {
            'id': self.id,
            'food_name': self.food_name,
            'emoji': self.emoji or '🍽️',  # ADD THIS
            'quantity_type': self.quantity_type,
            'quantity_kg': self.quantity_kg,
            'description': self.description,
            'expiry_time': self.expiry_time.isoformat(),
            'hours_left': round(hours_left, 1),
            'status': self.status
        }