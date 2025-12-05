"""
Test models.
"""
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Test(Base):
    """Test model."""
    
    __tablename__ = "tests"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    test_type = Column(String(50), nullable=False)  # learning_style, cognitive, knowledge
    category = Column(String(100), nullable=True)  # programming, algorithms, etc.
    
    # Configuration
    duration_minutes = Column(Integer, nullable=True)
    total_questions = Column(Integer, default=0)
    passing_score = Column(Float, nullable=True)
    
    # Metadata
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("students.id"), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    questions = relationship("TestQuestion", back_populates="test", cascade="all, delete-orphan")
    results = relationship("TestResult", back_populates="test")


class TestQuestion(Base):
    """Test question model."""
    
    __tablename__ = "test_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    test_id = Column(Integer, ForeignKey("tests.id"), nullable=False)
    
    # Question content
    question_text = Column(Text, nullable=False)
    question_type = Column(String(50), nullable=False)  # multiple_choice, true_false, scale
    options = Column(JSON, nullable=True)  # For multiple choice options
    correct_answer = Column(String(255), nullable=True)
    
    # Scoring
    points = Column(Float, default=1.0)
    weight = Column(Float, default=1.0)  # For weighted scoring
    
    # Metadata
    order = Column(Integer, default=0)
    category = Column(String(100), nullable=True)  # For categorization
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    test = relationship("Test", back_populates="questions")


class TestResult(Base):
    """Test result model."""
    
    __tablename__ = "test_results"
    
    id = Column(Integer, primary_key=True, index=True)
    test_id = Column(Integer, ForeignKey("tests.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    
    # Results
    score = Column(Float, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    answers = Column(JSON, nullable=False)  # Store student answers
    
    # Analysis
    time_taken_minutes = Column(Integer, nullable=True)
    completion_percentage = Column(Float, nullable=True)
    
    # Status
    status = Column(String(50), default="completed")  # completed, in_progress, abandoned
    
    # Timestamps
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    test = relationship("Test", back_populates="results")
    student = relationship("Student", back_populates="test_results")

