from pathlib import Path

import torch
import torch.nn as nn
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, models

from vision.detector import CATEGORIES, CNN_WEIGHTS, cnn_transform

DATA_DIR = Path("Dataset/cnn/train")
EPOCHS = 10
BATCH_SIZE = 32
LR = 1e-4
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

full = datasets.ImageFolder(DATA_DIR, transform=cnn_transform)
assert full.classes == CATEGORIES, (
    f"Folder names must exactly match CATEGORIES.\n"
    f"Found: {full.classes}\nExpected: {CATEGORIES}"
)

val_size = int(0.2 * len(full))
train_set, val_set = random_split(
    full, [len(full) - val_size, val_size],
    generator=torch.Generator().manual_seed(42),
)
train_loader = DataLoader(train_set, batch_size=BATCH_SIZE, shuffle=True)
val_loader = DataLoader(val_set, batch_size=BATCH_SIZE)


model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
model.fc = nn.Linear(model.fc.in_features, len(CATEGORIES))
model.to(DEVICE)

optimizer = torch.optim.Adam(model.parameters(), lr=LR)
loss_fn = nn.CrossEntropyLoss()

CNN_WEIGHTS.parent.mkdir(parents=True, exist_ok=True)
best_acc = 0.0

for epoch in range(EPOCHS):
    model.train()
    for x, y in train_loader:
        x, y = x.to(DEVICE), y.to(DEVICE)
        optimizer.zero_grad()
        loss = loss_fn(model(x), y)
        loss.backward()
        optimizer.step()

    model.eval()
    correct = total = 0
    with torch.no_grad():
        for x, y in val_loader:
            x, y = x.to(DEVICE), y.to(DEVICE)
            correct += (model(x).argmax(1) == y).sum().item()
            total += y.size(0)
    acc = correct / total
    print(f"Epoch {epoch + 1}/{EPOCHS}  val accuracy: {acc:.3f}")

    if acc > best_acc:
        best_acc = acc
        torch.save(model.state_dict(), CNN_WEIGHTS)

print(f"Best validation accuracy: {best_acc:.3f}. Saved to {CNN_WEIGHTS}")