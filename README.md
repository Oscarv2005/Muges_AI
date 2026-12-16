# MugesAI: AI-Powered Public Grievance System

MugesAI lets citizens report civic problems with a photo, a description, and an optional location. An AI model checks each photo for road defects and suggests a category. Municipal departments see and update the reports assigned to them, and administrators manage the system.

## Features

- **Citizens:** register, log in, submit complaints with a photo and location, and receive a reference number.
- **Department staff:** sign in with an invite code, see only complaints assigned to their department, and update status. They cannot delete reports.
- **Administrators:** see all reports, update status, delete records, and create department accounts.
- **AI analysis:** a YOLOv8 detector finds potholes, and a ResNet18 classifier is available for category prediction.
- **Analytics:** scikit-learn models for satisfaction and classification on the grievance dataset.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router |
| Backend | FastAPI, SQLAlchemy, Uvicorn |
| Database | MySQL 8 |
| Machine learning | PyTorch, torchvision, Ultralytics YOLOv8, scikit-learn |
| Auth | JWT (PyJWT), PBKDF2 password hashing |

## Project structure

```
AI Project/
├── backend/
│   ├── main.py              FastAPI routes
│   ├── auth.py              Authentication and role checks
│   ├── database.py          Database connection
│   ├── db_models.py         SQLAlchemy models
│   ├── train.py             scikit-learn training
│   ├── vision/
│   │   ├── detector.py      YOLO and CNN inference
│   │   ├── train_cnn.py     CNN training
│   │   ├── train_yolo.py    YOLO training
│   │   └── check_dataset.py Dataset validation
│   ├── models/              Trained weights (*.pt)
│   ├── Dataset/             Training data (not committed)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api.js           API client and token handling
    │   ├── roles.js         Role-based home pages
    │   ├── context/         Authentication state
    │   └── pages/           Screens and components
    └── package.json
```

## Roles and access

| Role | Can do | Cannot do |
|---|---|---|
| Citizen | Register, submit complaints, view the report page | See other reports, access staff pages |
| Department | View and update complaints for their department | Delete reports, see other departments |
| Administrator | View all reports, update status, delete, create staff accounts | Nothing restricted |

Access is enforced by the backend on every protected endpoint. The frontend hides links for convenience only.

## Prerequisites

- Python 3.12 or 3.13 from python.org (not the Microsoft Store version)
- Node.js 20 or newer
- MySQL 8.0
- Git

## Backend setup

1. Create and activate a virtual environment:

   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate        # Windows
   source .venv/bin/activate     # macOS or Linux
   ```

2. Install PyTorch from pytorch.org using the command for your system (CPU example):

   ```bash
   pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
   ```

3. Install the remaining packages:

   ```bash
   pip install -r requirements.txt
   ```

4. Create the database in MySQL:

   ```sql
   CREATE DATABASE grievance_db;
   ```

5. Copy `.env.example` to `.env` and fill in your values:

   ```ini
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=grievance_db
   DB_USER=root
   DB_PASSWORD=your_password
   DB_SSL_CA=
   JWT_SECRET=a-long-random-string
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=a-strong-password
   STAFF_INVITE_CODE=a-staff-access-code
   FRONTEND_ORIGINS=http://localhost:5173
   PUBLIC_API_URL=http://127.0.0.1:8000
   ```

   Generate `JWT_SECRET` with:

   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

6. Start the server:

   ```bash
   uvicorn main:app --reload
   ```

   The tables are created automatically, and the administrator account is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` if it does not exist. The API documentation is at `http://127.0.0.1:8000/docs`.

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend calls the backend at `http://127.0.0.1:8000` by default. For a different address, create `frontend/.env.production` or `.env.local` with:

```ini
VITE_API_BASE=https://your-api-address
```

## Using the application

- **Citizen:** register at `/register`, then submit a report at `/report`.
- **Administrator:** log in at `/login` with the `ADMIN_EMAIL` account. Create department accounts from **Department staff**.
- **Department staff:** register at `/staff/register` with the staff access code and your department, or log in at `/staff/login`.

## Machine learning models

The trained weights are stored in `backend/models/`. To retrain them:

```bash
python -m vision.train_cnn      # classifier, needs images in Dataset/cnn/train/<category>/
python -m vision.train_yolo     # detector, needs Dataset/yolo/ with images and labels
python train.py                 # scikit-learn models from the CSV dataset
```

Validate a YOLO dataset before training with `python check_dataset.py`.

## Security notes

- Never commit `.env`. Only `.env.example` belongs in the repository.
- Change `JWT_SECRET`, `ADMIN_PASSWORD`, and `STAFF_INVITE_CODE` before any public deployment.
- Rotate any credential that was shared in plain text.
- Use HTTPS in production.

## Deployment

The project can be deployed on a single Linux server with Nginx and Certbot for HTTPS, or on a free host such as Oracle Cloud Always Free for the backend and Netlify for the frontend. Set the production values in the server's `.env` and update `FRONTEND_ORIGINS` and `PUBLIC_API_URL` to match your domains.

## License

Add a license of your choice before publishing publicly.
