"""
Authentication endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, Header
from typing import Optional
from pydantic import BaseModel, EmailStr
from app.services.firebase_auth import firebase_auth_service
from app.models.student import Student
from app.core.database import get_db
from sqlalchemy.orm import Session

router = APIRouter()


class RegisterRequest(BaseModel):
    """Registration request model."""
    firebase_uid: str
    email: EmailStr
    full_name: str
    role: str = "student"  # student, teacher


async def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> Student:
    """
    Dependency to get current authenticated user.
    """
    import logging
    
    if not authorization:
        logging.warning("No authorization header provided")
        raise HTTPException(status_code=401, detail="Token de autenticación requerido")
    
    if not authorization.startswith("Bearer "):
        logging.warning(f"Invalid authorization format: {authorization[:20]}...")
        raise HTTPException(status_code=401, detail="Formato de token inválido. Debe ser 'Bearer <token>'")
    
    token = authorization.split("Bearer ")[1].strip()
    if not token:
        logging.warning("Empty token after Bearer prefix")
        raise HTTPException(status_code=401, detail="Token vacío")
    
    try:
        decoded_token = await firebase_auth_service.verify_token(token)
    except Exception as e:
        logging.error(f"Error verifying token: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Error al verificar token: {str(e)}")
    
    if not decoded_token:
        logging.warning("Token verification returned None")
        raise HTTPException(status_code=401, detail="Token inválido o expirado")
    
    firebase_uid = decoded_token.get("uid")
    email = decoded_token.get("email")
    
    if not firebase_uid:
        logging.error("No UID in decoded token")
        raise HTTPException(status_code=401, detail="Token inválido: no contiene UID")
    
    # Get or create student
    student = db.query(Student).filter(Student.firebase_uid == firebase_uid).first()
    
    if not student:
        # Create new student
        try:
            student = Student(
                firebase_uid=firebase_uid,
                email=email,
                full_name=decoded_token.get("name", email.split("@")[0] if email else "Usuario"),
                is_verified=decoded_token.get("email_verified", False)
            )
            db.add(student)
            db.commit()
            db.refresh(student)
            logging.info(f"Created new student: {student.email}")
        except Exception as e:
            db.rollback()
            logging.error(f"Error al crear estudiante: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Error al guardar estudiante: {str(e)}")
    
    return student


@router.post("/verify")
async def verify_token(
    token: str,
    db: Session = Depends(get_db)
):
    """Verify Firebase token and return user info."""
    decoded_token = await firebase_auth_service.verify_token(token)
    
    if not decoded_token:
        raise HTTPException(status_code=401, detail="Token inválido")
    
    firebase_uid = decoded_token.get("uid")
    student = db.query(Student).filter(Student.firebase_uid == firebase_uid).first()
    
    if student:
        return {
            "authenticated": True,
            "user": {
                "id": student.id,
                "email": student.email,
                "full_name": student.full_name,
                "role": student.role
            }
        }
    
    return {"authenticated": False}


@router.post("/register")
async def register_user(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):
    """Register a new user (student or teacher)."""
    # Validate role
    if request.role not in ["student", "teacher"]:
        raise HTTPException(status_code=400, detail="Rol inválido. Debe ser 'student' o 'teacher'")
    
    # Check if user already exists
    existing_user = db.query(Student).filter(
        (Student.firebase_uid == request.firebase_uid) | 
        (Student.email == request.email)
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="El usuario ya existe")
    
    # Create new user
    try:
        new_user = Student(
            firebase_uid=request.firebase_uid,
            email=request.email,
            full_name=request.full_name,
            role=request.role,
            is_active=True,
            is_verified=False
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
            "message": "Usuario registrado exitosamente"
        }
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al registrar usuario: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error al registrar usuario: {str(e)}")

