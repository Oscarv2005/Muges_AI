from pathlib import Path
from typing import List, Optional
import uuid
import hmac
import os
import joblib
import pandas as pd
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth import (
    create_token,
    get_current_user,
    hash_password,
    normalize_email,
    public_user,
    require_admin,
    require_staff,
    seed_admin,
    verify_password,
)
from database import Base, SessionLocal, engine, get_db
from db_models import Grievance, User
from vision.detector import GrievanceVision

BASE_DIR = Path(__file__).resolve().parent

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
ALLOWED_STATUSES = {"Submitted", "In Progress", "Resolved", "Rejected"}
MAX_FILE_SIZE = 5 * 1024 * 1024

DEPARTMENTS = [
    "Public Works",
    "Electrical Wing",
    "Water & Sewerage",
    "Sanitation",
    "Horticulture",
    "Town Planning",
    "Environment Cell",
    "Health Department",
    "Revenue Branch",
    "General Administration",
]

CATEGORY_DEPARTMENT = {
    "Roads & Potholes": "Public Works",
    "Solid Waste": "Sanitation",
    "Street Lighting": "Electrical Wing",
    "Sewerage & Drainage": "Water & Sewerage",
    "No issue detected": "General Administration",
    "Other": "General Administration",
}
DEFAULT_DEPARTMENT = "General Administration"

vision = GrievanceVision()
linear_model = joblib.load(BASE_DIR / "linear_model.pkl")
decision_tree = joblib.load(BASE_DIR / "decision_tree.pkl")

app = FastAPI(
    title="AI Municipal Grievance System",
    description="ML Predict API",
    version="1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed_admin(db)


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=190)
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: str
    password: str


class StaffIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=190)
    password: str = Field(min_length=8, max_length=128)
    department: str


class GrievanceInput(BaseModel):
    days_to_resolve: float


def to_frame(days: float) -> pd.DataFrame:
    return pd.DataFrame({"Days to Resolve": [days]})


@app.get("/")
def home():
    return {"message": "Municipal Grievance System is working"}

class StaffRegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=190)
    password: str = Field(min_length=8, max_length=128)
    department: str
    invite_code: str = Field(min_length=1, max_length=200)


STAFF_INVITE_CODE = os.getenv("STAFF_INVITE_CODE", "")
# ---------- Auth ----------

@app.post("/auth/register", status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = normalize_email(data.email)
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role="citizen",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_token(user), "user": public_user(user)}


@app.post("/auth/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == normalize_email(data.email)).first()
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return {"token": create_token(user), "user": public_user(user)}


@app.get("/auth/me")
def me(user: User = Depends(get_current_user)):
    return public_user(user)

@app.post("/auth/register-staff", status_code=201)
def register_staff(data: StaffRegisterIn, db: Session = Depends(get_db)):
    if not STAFF_INVITE_CODE or not hmac.compare_digest(
        data.invite_code.strip(), STAFF_INVITE_CODE
    ):
        raise HTTPException(status_code=403, detail="The staff access code is incorrect")

    if data.department not in DEPARTMENTS:
        raise HTTPException(status_code=400, detail="Choose a valid department")

    email = normalize_email(data.email)
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role="department",
        department=data.department,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_token(user), "user": public_user(user)}


@app.post("/auth/staff-login")
def staff_login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == normalize_email(data.email)).first()
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    if user.role not in ("admin", "department"):
        raise HTTPException(
            status_code=403,
            detail="This is a citizen account. Please use the citizen login.",
        )
    return {"token": create_token(user), "user": public_user(user)}

# ---------- Departments and staff (admin only) ----------

@app.get("/departments")
def list_departments():
    return DEPARTMENTS

@app.get("/admin/staff")
def list_staff(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    rows = db.query(User).filter(User.role == "department").order_by(User.full_name).all()
    return [public_user(u) for u in rows]


@app.post("/admin/staff", status_code=201)
def create_staff(
    data: StaffIn,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    if data.department not in DEPARTMENTS:
        raise HTTPException(status_code=400, detail="Choose a valid department")

    email = normalize_email(data.email)
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        password_hash=hash_password(data.password),
        role="department",
        department=data.department,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return public_user(user)


# ---------- Prediction (public) ----------

@app.post("/predict-satisfaction")
def predict_satisfaction(data: GrievanceInput):
    prediction = linear_model.predict(to_frame(data.days_to_resolve))
    return {
        "days_to_resolve": data.days_to_resolve,
        "predicted_satisfaction": round(float(prediction[0]), 2),
    }


@app.post("/predict-class")
def predict_class(data: GrievanceInput):
    prediction = decision_tree.predict(to_frame(data.days_to_resolve))
    return {
        "days_to_resolve": data.days_to_resolve,
        "predicted_class": str(prediction[0]),
    }


# ---------- Grievances ----------

@app.post("/upload-image")
async def upload_image(
    files: List[UploadFile] = File(...),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    description: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    uploaded_images = []

    for file in files:
        extension = Path(file.filename).suffix.lower()
        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, JPEG and PNG images are allowed",
            )

        if file.content_type not in ["image/jpeg", "image/png"]:
            raise HTTPException(status_code=400, detail="Invalid image format")

        content = await file.read()

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="Image size must be below 5 MB")

        try:
            analysis = vision.analyze(content)
        except Exception:
            raise HTTPException(
                status_code=400,
                detail=f"Could not read image: {file.filename}",
            )

        filename = f"{uuid.uuid4()}{extension}"
        file_path = UPLOAD_DIR / filename
        with open(file_path, "wb") as image:
            image.write(content)

        category = analysis["category"]
        category_name = category["category"] or "Unknown"
        grievance = Grievance(
            image_filename=filename,
            category=category_name,
            category_confidence=category.get("confidence"),
            department=CATEGORY_DEPARTMENT.get(category_name, DEFAULT_DEPARTMENT),
            detections=analysis["detections"],
            latitude=latitude,
            longitude=longitude,
            description=description,
        )
        db.add(grievance)
        db.commit()
        db.refresh(grievance)

        uploaded_images.append({
            "id": grievance.id,
            "filename": filename,
            "image_path": str(file_path),
            "analysis": analysis,
        })

    return {"message": "Images uploaded successfully", "images": uploaded_images}


@app.get("/grievances")
def list_grievances(
    db: Session = Depends(get_db),
    staff: User = Depends(require_staff),
):
    query = db.query(Grievance)
    if staff.role == "department":
        query = query.filter(Grievance.department == staff.department)

    rows = query.order_by(Grievance.created_at.desc()).all()
    return [
        {
            "id": g.id,
            "image_filename": g.image_filename,
            "image_url": f"http://127.0.0.1:8000/uploads/{g.image_filename}",
            "category": g.category,
            "category_confidence": g.category_confidence,
            "department": g.department,
            "detections": g.detections,
            "latitude": g.latitude,
            "longitude": g.longitude,
            "status": g.status,
            "created_at": g.created_at.isoformat(),
        }
        for g in rows
    ]


@app.patch("/grievances/{grievance_id}")
def update_status(
    grievance_id: int,
    status: str = Form(...),
    db: Session = Depends(get_db),
    staff: User = Depends(require_staff),
):
    if status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(sorted(ALLOWED_STATUSES))}",
        )

    grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
    if grievance is None:
        raise HTTPException(status_code=404, detail="Grievance not found")

    if staff.role == "department" and grievance.department != staff.department:
        raise HTTPException(status_code=403, detail="This report belongs to another department")

    grievance.status = status
    db.commit()
    db.refresh(grievance)
    return {"id": grievance.id, "status": grievance.status, "message": "Status updated"}


@app.delete("/grievances/{grievance_id}")
def delete_grievance(
    grievance_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
    if grievance is None:
        raise HTTPException(status_code=404, detail="Grievance not found")

    image_path = UPLOAD_DIR / grievance.image_filename
    db.delete(grievance)
    db.commit()

    if image_path.exists():
        image_path.unlink()

    return {"id": grievance_id, "message": "Grievance deleted"}