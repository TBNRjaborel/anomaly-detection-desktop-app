from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from PIL import Image
import io
import time

app = FastAPI()

# Allow requests from Electron/React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this later for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load all three models once at startup
MODELS = {
    "nano":   YOLO("models/nano/best.pt"),
    "small":  YOLO("models/small/best.pt"),
    "medium": YOLO("models/medium/best.pt"),
}

print("✅ All YOLOv8 models loaded and ready")


@app.get("/models")
def list_models():
    return {
        "models": [
            {"name": "nano",   "description": "Fastest, lowest accuracy"},
            {"name": "small",  "description": "Balanced speed and accuracy"},
            {"name": "medium", "description": "Slowest, highest accuracy"},
        ]
    }


@app.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    model_name: str = "medium"
):
    # Validate model selection
    if model_name not in MODELS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid model. Choose from: {list(MODELS.keys())}"
        )

    # Read and open image
    contents = await file.read()
    img = Image.open(io.BytesIO(contents))

    # Run detection and time it
    start = time.time()
    results = MODELS[model_name].predict(img, imgsz=416, conf=0.25, verbose=False)
    inference_ms = round((time.time() - start) * 1000, 2)

    # Parse YOLOv8 results into clean JSON
    detections = []
    result = results[0]
    class_names = result.names

    for box in result.boxes:
        x1, y1, x2, y2 = box.xyxy[0].tolist()
        detections.append({
            "class": class_names[int(box.cls[0])],
            "confidence": round(float(box.conf[0]), 3),
            "bbox": {
                "x": round(x1, 1),
                "y": round(y1, 1),
                "width": round(x2 - x1, 1),
                "height": round(y2 - y1, 1),
            }
        })

    return {
        "filename": file.filename,
        "image_size": {"width": img.size[0], "height": img.size[1]},
        "model_used": model_name,
        "inference_time_ms": inference_ms,
        "detection_count": len(detections),
        "detections": detections,
    }