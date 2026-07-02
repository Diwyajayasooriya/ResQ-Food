@auth_bp.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    
    # Check if user exists
    existing = User.query.filter_by(email=data['email']).first()
    if existing:
        return jsonify({'error': 'Email already registered'}), 400
    
    # Create new user
    user = User(
        email=data['email'],
        name=data['name'],
        role=data['role'],
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        latitude=data.get('latitude'),
        longitude=data.get('longitude')
    )
    user.set_password(data['password'])
    
    # Add role-specific fields
    if data['role'] == 'restaurant':
        user.restaurant_type = data.get('restaurant_type', '')
        user.opening_hours = data.get('opening_hours', '')
    else:
        user.charity_registration = data.get('charity_registration', '')
        user.mission_statement = data.get('mission_statement', '')
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'Registration successful! Please wait for admin approval.', 'user_id': user.id})