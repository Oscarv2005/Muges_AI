from pathlib import Path
import yaml

ROOT = Path("Dataset/yolo")
cfg = yaml.safe_load((ROOT / "data.yaml").read_text(encoding="utf-8"))

names = cfg["names"]
if isinstance(names, dict):
    names = [names[k] for k in sorted(names)]
nc = len(names)
print(f"Classes ({nc}): {names}\n")

IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

for split in ["train", "val"]:
    img_dir = ROOT / "images" / split
    lbl_dir = ROOT / "labels" / split

    print(f"[{split}]")
    if not img_dir.is_dir():
        print(f"  MISSING folder: {img_dir}\n")
        continue
    if not lbl_dir.is_dir():
        print(f"  MISSING folder: {lbl_dir}\n")
        continue

    images = [p for p in img_dir.iterdir() if p.suffix.lower() in IMG_EXT]
    labels = list(lbl_dir.glob("*.txt"))

    missing = [p.name for p in images if not (lbl_dir / f"{p.stem}.txt").exists()]
    orphan = [l.name for l in labels
              if not any((img_dir / f"{l.stem}{e}").exists() for e in IMG_EXT)]

    empty = 0
    bad_cls = []
    total_boxes = 0
    for lf in labels:
        lines = [ln for ln in lf.read_text().splitlines() if ln.strip()]
        if not lines:
            empty += 1
        for ln in lines:
            total_boxes += 1
            cls = int(float(ln.split()[0]))
            if not (0 <= cls < nc):
                bad_cls.append((lf.name, cls))

    print(f"  images: {len(images)}   labels: {len(labels)}   boxes: {total_boxes}")
    print(f"  empty labels (background): {empty}")
    print(f"  images missing a label: {len(missing)}")
    print(f"  labels with no image: {len(orphan)}")
    print(f"  invalid class IDs: {len(bad_cls)}")
    if bad_cls:
        print(f"  examples: {bad_cls[:5]}")
    print()