from flask import Blueprint, request, jsonify
import json
import os

sell_bp = Blueprint('sell', __name__)

listings = []

@sell_bp.route('/sell', methods=['POST'])
def list_parts():
    data = request.json
    parts = data.get('parts', [])
    seller = data.get('seller_name', 'Anonymous')
    device = data.get('device_model', '')

    for part in parts:
        listings.append({
            'id': len(listings) + 1,
            'seller': seller,
            'device': device,
            'part': part['part'],
            'condition': part.get('condition', 'Good'),
            'price_inr': part.get('resale_value_inr', 0)
        })

    return jsonify({'message': 'Parts listed successfully', 'count': len(parts)})

@sell_bp.route('/sell/listings', methods=['GET'])
def get_listings():
    return jsonify(listings)
