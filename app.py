"""
LeafGuard AI - Python Flask + OpenCV + CNN Plant Disease Detection API
"""

from pathlib import Path
import cv2
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

MODEL_PATH = Path(__file__).resolve().parent / "models" / "leafguard_cnn.h5"


def segment_leaf_hsv(img_bgr: np.ndarray) -> dict:
    hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
    # Foliage mask (exclude dark/gray background)
    foliage = (hsv[:, :, 1] > 35) & (hsv[:, :, 2] > 30) & (hsv[:, :, 2] < 245)
    total = int(np.sum(foliage)) or 1
    # Healthy green hue range in OpenCV HSV [35..85]
    healthy = foliage & (hsv[:, :, 0] >= 38) & (hsv[:, :, 0] <= 85)
    lesion_pct = round(100.0 * (1.0 - float(np.sum(healthy)) / total), 1)
    return {"lesion_pct": lesion_pct}


@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "leafguard-ai",
        "cnn_model_loaded": MODEL_PATH.exists(),
    })


@app.post("/api/scan")
def scan_leaf():
    if "image" not in request.files:
        return jsonify({"error": "No image provided"}), 400
    raw = request.files["image"].read()
    arr = np.frombuffer(raw, np.uint8)
    img_bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img_bgr is None:
        return jsonify({"error": "Invalid image file"}), 400

    resized = cv2.resize(img_bgr, (224, 224))
    denoised = cv2.GaussianBlur(resized, (3, 3), 0)
    stats = segment_leaf_hsv(denoised)

    if not MODEL_PATH.exists():
        return jsonify({
            "status": "segmented_only",
            "lesion_pct": stats["lesion_pct"],
            "prediction": "CNN Model Weights Not Loaded",
            "confidence": None,
            "note": "Place trained Keras CNN model at backend/models/leafguard_cnn.h5",
        })

    return jsonify({"status": "ok", "lesion_pct": stats["lesion_pct"]})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5003, debug=False)
