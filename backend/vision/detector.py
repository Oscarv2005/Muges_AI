from io import BytesIO
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms
from ultralytics import YOLO

BASE_DIR = Path(__file__).resolve().parent.parent
CNN_WEIGHTS = BASE_DIR / "models" / "cnn_grievance.pt"
YOLO_WEIGHTS = BASE_DIR / "models" / "yolo_grievance.pt"

CATEGORIES = sorted(["Roads & Potholes", "Other"])

cnn_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225]),
])


def build_cnn(num_classes: int) -> nn.Module:
    model = models.resnet18(weights=None)
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model


class GrievanceVision:
    def __init__(self, conf_threshold: float = 0.25):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.conf_threshold = conf_threshold

        self.cnn = build_cnn(len(CATEGORIES))
        self.cnn_ready = CNN_WEIGHTS.exists()
        if self.cnn_ready:
            self.cnn.load_state_dict(
                torch.load(CNN_WEIGHTS, map_location=self.device)
            )
        self.cnn.to(self.device).eval()

        self.yolo_ready = YOLO_WEIGHTS.exists()
        self.yolo = YOLO(str(YOLO_WEIGHTS)) if self.yolo_ready else None

    @torch.no_grad()
    def classify(self, image: Image.Image) -> dict:
        # Kept for later, when the CNN has real "Other" data.
        tensor = cnn_transform(image).unsqueeze(0).to(self.device)
        probs = torch.softmax(self.cnn(tensor), dim=1)[0]
        idx = int(torch.argmax(probs))
        return {
            "category": CATEGORIES[idx],
            "confidence": round(float(probs[idx]), 3),
            "trained": self.cnn_ready,
        }

    def detect(self, image: Image.Image) -> list[dict]:
        if not self.yolo_ready:
            return []
        results = self.yolo.predict(
            image, conf=self.conf_threshold, verbose=False
        )
        detections = []
        for box in results[0].boxes:
            detections.append({
                "label": self.yolo.names[int(box.cls)],
                "confidence": round(float(box.conf), 3),
                "bbox": [round(v, 1) for v in box.xyxy[0].tolist()],
            })
        return detections

    def categorize(self, detections: list[dict]) -> dict:
        if not self.yolo_ready:
            return {"category": None, "confidence": None, "trained": False}
        if not detections:
            return {"category": "No issue detected", "confidence": None, "trained": True}
        top = max(detections, key=lambda d: d["confidence"])
        return {
            "category": "Roads & Potholes",
            "confidence": top["confidence"],
            "trained": True,
        }

    def analyze(self, image_bytes: bytes) -> dict:
        image = Image.open(BytesIO(image_bytes)).convert("RGB")
        detections = self.detect(image)
        return {
            "category": self.categorize(detections),
            "detections": detections,
            "yolo_trained": self.yolo_ready,
            "model": "yolo",
        }