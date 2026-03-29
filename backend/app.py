from flask import Flask
from flask_cors import CORS
from routes.diagnose import diagnose_bp
from routes.parts import parts_bp
from routes.sell import sell_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(diagnose_bp)
app.register_blueprint(parts_bp)
app.register_blueprint(sell_bp)

@app.route('/')
def index():
    return {'message': 'ReuseCircuit API is running'}

if __name__ == '__main__':
    app.run(debug=True, port=5000)
