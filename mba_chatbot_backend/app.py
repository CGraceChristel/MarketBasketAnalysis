from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
from utils.answers import get_answer

app = Flask(__name__)
CORS(app)

# load rules dataset (you can replace with your real one)
rules_df = pd.read_csv("data/rules.csv")

# 1. Category list
@app.route("/categories")
def categories():
    return jsonify({
        "categories": ["overview", "trends", "explain"]
    })

# 2. Questions per category
@app.route("/questions/<category>")
def get_questions(category):
    questions = {
        "overview": [
            {"id": 1, "q": "Which products have the strongest associations overall?"},
            {"id": 2, "q": "Which category shows the most cross-selling opportunities?"},
            {"id": 3, "q": "Which products should be bundled together for promotions?"},
            {"id": 4, "q": "Which items could increase sales if offered together?"}
        ],
        "trends": [
            {"id": 5, "q": "How do associations change over time?"},
            {"id": 6, "q": "Which product relationships are new or emerging?"}
        ],
        "explain": [
            {"id": 7, "q": "What’s the difference between support and lift?"},
            {"id": 8, "q": "Suggest a marketing campaign based on the results."},
            {"id": 9, "q": "How can I use this data for inventory management?"},
            {"id": 10, "q": "What are the most profitable item pairs for cross-promotion?"}
        ]
    }
    return jsonify({"questions": questions.get(category, [])})

# 3. Answer endpoint
@app.route("/answer", methods=["POST"])
def answer():
    data = request.get_json()
    qid = int(data.get("question_id", 0))
    params = data.get("params", {})
    result = get_answer(qid, rules_df, params)
    return jsonify(result)

if __name__ == "__main__":
    app.run(port=5000, debug=True)
