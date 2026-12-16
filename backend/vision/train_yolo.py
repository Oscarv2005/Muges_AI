from pathlib import Path
import shutil

from ultralytics import YOLO

DATA_YAML = Path("Dataset/yolo/data.yaml")
OUTPUT_WEIGHTS = Path("models") / "yolo_grievance.pt"

model = YOLO("yolov8n.pt")  
model.train(
    data=str(DATA_YAML),
    epochs=50,
    imgsz=640,
    batch=16,
    project="runs",
    name="grievance",
)

best = Path(model.trainer.best)
OUTPUT_WEIGHTS.parent.mkdir(parents=True, exist_ok=True)
shutil.copy(best, OUTPUT_WEIGHTS)
print(f"YOLO weights saved to {OUTPUT_WEIGHTS}")