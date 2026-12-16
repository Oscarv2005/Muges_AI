from sqlalchemy import text
from database import engine

with engine.connect() as conn:
    version = conn.execute(text("SELECT VERSION()")).scalar()
    print("Connected. MySQL version:", version)