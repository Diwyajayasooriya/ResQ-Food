from flask import Flask, request, jsonify, session
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import os
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = 'your-secret-key-here-12345'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///foodwaste.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

# Initialize extensions
CORS(app, supports_credentials=True, origins=['http://localhost:5500', 'http://127.0.0.1:5500'])
db = SQLAlchemy(app)

# ==================== DATABASE MODELS ====================

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    address = db.Column(db.String(200))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_approved = db.Column(db.Boolean, default=True)
    
    restaurant_type = db.Column(db.String(50))
    opening_hours = db.Column(db.String(200))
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
            'address': self.address
        }


class FoodItem(db.Model):
    __tablename__ = 'food_items'
    
    id = db.Column(db.Integer, primary_key=True)
    restaurant_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    food_name = db.Column(db.String(100), nullable=False)
    emoji = db.Column(db.String(10), default='🍽️')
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
            'emoji': self.emoji or '🍽️',
            'quantity_type': self.quantity_type,
            'quantity_kg': self.quantity_kg,
            'description': self.description,
            'expiry_time': self.expiry_time.isoformat(),
            'hours_left': round(hours_left, 1),
            'status': self.status
        }


# ==================== AUTHENTICATION DECORATOR ====================

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Please login first'}), 401
        return f(*args, **kwargs)
    return decorated_function


# ==================== AUTHENTICATION ENDPOINTS ====================

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    
    existing = User.query.filter_by(email=data['email']).first()
    if existing:
        return jsonify({'error': 'Email already registered'}), 400
    
    user = User(
        name=data['name'],
        email=data['email'],
        phone=data.get('phone', ''),
        role=data['role'],
        address=data.get('address', ''),
        is_approved=True
    )
    user.set_password(data['password'])
    
    if data['role'] == 'restaurant':
        user.restaurant_type = data.get('restaurant_type', '')
        user.opening_hours = data.get('opening_hours', '')
    else:
        user.charity_registration = data.get('charity_registration', '')
        user.mission_statement = data.get('mission_statement', '')
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        'message': 'Registration successful!',
        'user_id': user.id,
        'role': user.role
    }), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if not user.is_approved:
        return jsonify({'error': 'Account pending approval'}), 403
    
    session['user_id'] = user.id
    session['user_role'] = user.role
    session['user_name'] = user.name
    
    return jsonify({
        'message': 'Login successful',
        'user_id': user.id,
        'name': user.name,
        'role': user.role
    }), 200


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out'})


@app.route('/api/auth/me', methods=['GET'])
@login_required
def get_current_user():
    user = User.query.get(session['user_id'])
    return jsonify(user.to_dict())


# ==================== RESTAURANT FOOD MANAGEMENT ====================

@app.route('/api/restaurant/foods', methods=['GET'])
@login_required
def get_restaurant_foods():
    if session['user_role'] != 'restaurant':
        return jsonify({'error': 'Access denied'}), 403
    
    foods = FoodItem.query.filter_by(
        restaurant_id=session['user_id'],
        status='available'
    ).order_by(FoodItem.expiry_time.asc()).all()
    
    return jsonify([f.to_dict() for f in foods])


@app.route('/api/restaurant/foods', methods=['POST'])
@login_required
def add_food_item():
    if session['user_role'] != 'restaurant':
        return jsonify({'error': 'Access denied'}), 403
    
    data = request.json
    
    print(f"📦 Received: {data}")
    
    try:
        expiry = datetime.fromisoformat(data['expiry_time'])
        
        food = FoodItem(
            restaurant_id=session['user_id'],
            food_name=data['food_name'],
            emoji=data.get('emoji', '🍽️'),
            quantity_type=data['quantity_type'],
            quantity_kg=float(data['quantity_kg']),
            description=data.get('description', ''),
            expiry_time=expiry
        )
        
        db.session.add(food)
        db.session.commit()
        
        print(f"✅ Saved: {food.food_name} ({food.quantity_type}: {food.quantity_kg})")
        
        return jsonify(food.to_dict()), 201
    except Exception as e:
        print(f"❌ Error: {e}")
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/restaurant/foods/<int:food_id>', methods=['PUT'])
@login_required
def update_food_item(food_id):
    if session['user_role'] != 'restaurant':
        return jsonify({'error': 'Access denied'}), 403
    
    food = FoodItem.query.get_or_404(food_id)
    
    if food.restaurant_id != session['user_id']:
        return jsonify({'error': 'Access denied'}), 403
    
    data = request.json
    
    if 'food_name' in data:
        food.food_name = data['food_name']
    if 'emoji' in data:
        food.emoji = data['emoji']
    if 'quantity_type' in data:
        food.quantity_type = data['quantity_type']
    if 'quantity_kg' in data:
        food.quantity_kg = data['quantity_kg']
    if 'description' in data:
        food.description = data['description']
    if 'expiry_time' in data:
        food.expiry_time = datetime.fromisoformat(data['expiry_time'])
    
    db.session.commit()
    return jsonify(food.to_dict())


@app.route('/api/restaurant/foods/<int:food_id>', methods=['DELETE'])
@login_required
def delete_food_item(food_id):
    if session['user_role'] != 'restaurant':
        return jsonify({'error': 'Access denied'}), 403
    
    food = FoodItem.query.get_or_404(food_id)
    
    if food.restaurant_id != session['user_id']:
        return jsonify({'error': 'Access denied'}), 403
    
    db.session.delete(food)
    db.session.commit()
    return jsonify({'message': 'Food item deleted'})


# ==================== PUBLIC ENDPOINTS ====================

@app.route('/api/restaurants', methods=['GET'])
def get_restaurants():
    restaurants = User.query.filter_by(role='restaurant', is_approved=True).all()
    return jsonify([r.to_dict() for r in restaurants])


@app.route('/api/food/listings', methods=['GET'])
def get_available_food():
    now = datetime.utcnow()
    foods = FoodItem.query.filter(
        FoodItem.status == 'available',
        FoodItem.expiry_time > now
    ).all()
    
    result = []
    for food in foods:
        item = food.to_dict()
        restaurant = User.query.get(food.restaurant_id)
        item['restaurant_name'] = restaurant.name if restaurant else 'Unknown'
        result.append(item)
    
    return jsonify(result)


@app.route('/api/stats', methods=['GET'])
def get_stats():
    restaurants = User.query.filter_by(role='restaurant', is_approved=True).count()
    charities = User.query.filter_by(role='charity', is_approved=True).count()
    available = FoodItem.query.filter_by(status='available').count()
    
    return jsonify({
        'total_restaurants': restaurants,
        'total_charities': charities,
        'available_food_items': available,
        'food_saved_kg': 0
    })


# ==================== CREATE TABLES ====================

with app.app_context():
    db.drop_all()  # This will delete old tables
    db.create_all()  # This creates fresh tables with all columns
    print("✅ Database tables created with all columns (emoji, quantity_type)!")


# ==================== RUN SERVER ====================

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🍽️ ResQ Food AI Platform")
    print("="*50)
    print(f"🌐 Server running at: http://localhost:5000")
    print("="*50 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)