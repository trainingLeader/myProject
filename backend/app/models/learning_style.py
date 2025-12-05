"""
Learning style model.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class LearningStyle(Base):
    """Learning style model."""
    
    __tablename__ = "learning_styles"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    test_result_id = Column(Integer, ForeignKey("test_results.id"), nullable=True)
    
    # Learning style classification
    style_type = Column(String(100), nullable=False)  # visual, auditory, kinesthetic, reading/writing
    style_category = Column(String(100), nullable=True)  # VARK, Kolb, etc.
    
    # Scores for different dimensions
    visual_score = Column(Float, default=0.0)
    auditory_score = Column(Float, default=0.0)
    kinesthetic_score = Column(Float, default=0.0)
    reading_score = Column(Float, default=0.0)
    
    # Additional metadata
    confidence = Column(Float, default=0.0)  # Confidence in classification
    details = Column(JSON, nullable=True)  # Additional analysis details
    
    # Description
    description = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    student = relationship("Student", back_populates="learning_styles")

