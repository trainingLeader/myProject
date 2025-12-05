"""
API v1 routes.
"""
from fastapi import APIRouter
from app.api.v1 import students, tests, learning_styles, recommendations, reports, auth, admin

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(students.router, prefix="/students", tags=["students"])
api_router.include_router(tests.router, prefix="/tests", tags=["tests"])
api_router.include_router(learning_styles.router, prefix="/learning-styles", tags=["learning-styles"])
api_router.include_router(recommendations.router, prefix="/recommendations", tags=["recommendations"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])

