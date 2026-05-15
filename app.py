from flask import Flask, request, jsonify
from flask_cors import CORS
from genai_core import process_complaint

app = Flask(__name__)
CORS(app)

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text"}), 400

    result = process_complaint(text)

    return jsonify({
        "category": result["category"],
        "priority": result["priority"],
        "summary": result["summary"],
        "translated": result["translated_text"]
    })

if __name__ == "__main__":
    app.run(port=5001, debug=True)