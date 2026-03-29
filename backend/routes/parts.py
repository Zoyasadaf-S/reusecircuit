from flask import Blueprint, request, jsonify
import json
import os

parts_bp = Blueprint('parts', __name__)

DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'dealers.json')

@parts_bp.route('/parts', methods=['GET'])
def get_parts():
    part_name = request.args.get('part', '').lower()
    with open(DATA_PATH) as f:
        dealers = json.load(f)

    results = []
    for dealer in dealers:
        for p in dealer['parts']:
            if part_name in p['part'].lower():
                results.append({
                    'dealer_name': dealer['name'],
                    'dealer_rating': dealer['rating'],
                    'location': dealer['location'],
                    'part': p['part'],
                    'device': p['device'],
                    'price_inr': p['price_inr'],
                    'stock': p['stock']
                })

    results.sort(key=lambda x: x['price_inr'])
    return jsonify(results)
