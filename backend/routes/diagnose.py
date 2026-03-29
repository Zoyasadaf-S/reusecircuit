from flask import Blueprint, request, jsonify
from services.gemini import diagnose_device

diagnose_bp = Blueprint('diagnose', __name__)

@diagnose_bp.route('/diagnose', methods=['POST'])
def diagnose():
    try:
        data = request.json
        device_model = data.get('device_model', '')
        age = data.get('age', '')
        fault = data.get('fault', '')

        if not device_model or not fault:
            return jsonify({'error': 'Device model and fault are required'}), 400

        result = diagnose_device(device_model, age, fault)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
