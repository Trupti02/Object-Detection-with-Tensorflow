# app.py
from flask import Flask, render_template, request, jsonify, send_file
from io import BytesIO
from PIL import Image
import base64

from model import detect, draw_detections

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/detect', methods=['POST'])
def detect_endpoint():
    try:
        if 'image' in request.files:  # File Upload
            file = request.files['image']
            img = Image.open(file.stream).convert("RGB")
        else:  # Base64 (webcam)
            data = request.get_json()
            if not data or 'image' not in data:
                return jsonify({'error': 'No image found'}), 400
            b64 = data['image'].split(',')[1]
            img = Image.open(BytesIO(base64.b64decode(b64))).convert("RGB")

        results = detect(img)
        out_img = draw_detections(img, results)

        buf = BytesIO()
        out_img.save(buf, format='PNG')
        buf.seek(0)

        return send_file(buf, mimetype='image/png')

    except Exception as e:
        print("Error >>", e)
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
