"""
Cognitive difficulty model.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class CognitiveDifficulty(Base):
    """Cognitive difficulty model."""
    
    __tablename__ = "cognitive_difficulties"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    test_result_id = Column(Integer, ForeignKey("test_results.id"), nullable=True)
    
    # Difficulty classification
    difficulty_type = Column(String(100), nullable=False)  # abstraction, logic, memory, attention, etc.
    severity = Column(String(50), nullable=False)  # low, medium, high
    severity_score = Column(Float, default=0.0)  # 0-1 scale
    
    # Details
    description = Column(Text, nullable=True)
    detected_patterns = Column(JSON, nullable=True)  # Patterns that led to detection
    affected_areas = Column(JSON, nullable=True)  # Programming concepts affected
    
    # Recommendations
    suggested_interventions = Column(JSON, nullable=True)
    
    # Status
    is_resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    detected_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    student = relationship("Student", back_populates="cognitive_difficulties")

