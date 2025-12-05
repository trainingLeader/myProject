"""
Recommendation model.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Recommendation(Base):
    """Recommendation model."""
    
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    learning_style_id = Column(Integer, ForeignKey("learning_styles.id"), nullable=True)
    
    # Recommendation content
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)  # study_method, resource, technique
    
    # Recommendation details
    priority = Column(Integer, default=0)  # 0-10, higher is more important
    estimated_impact = Column(Float, default=0.0)  # Expected improvement score
    resources = Column(JSON, nullable=True)  # Links, books, tools, etc.
    
    # Status
    is_applied = Column(Boolean, default=False)
    applied_at = Column(DateTime(timezone=True), nullable=True)
    effectiveness_score = Column(Float, nullable=True)  # After application
    
    # AI metadata
    ai_model_used = Column(String(100), nullable=True)
    generation_metadata = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    student = relationship("Student", back_populates="recommendations")

