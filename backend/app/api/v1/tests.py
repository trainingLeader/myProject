"""
Test endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from pydantic import BaseModel
from datetime import datetime
from app.core.database import get_db
from app.models.student import Student
from app.models.test import Test, TestQuestion, TestResult
from app.api.v1.auth import get_current_user
from app.services.ai_service import ai_service
from app.models.learning_style import LearningStyle
from app.models.cognitive_difficulty import CognitiveDifficulty

router = APIRouter()


class TestResponse(BaseModel):
    """Test response model."""
    id: int
    title: str
    description: str | None
    test_type: str
    category: str | None
    duration_minutes: int | None
    total_questions: int
    
    class Config:
        from_attributes = True


class QuestionResponse(BaseModel):
    """Question response model."""
    id: int
    question_text: str
    question_type: str
    options: Dict[str, Any] | None
    points: float
    order: int
    
    class Config:
        from_attributes = True


class TestSubmission(BaseModel):
    """Test submission model."""
    test_id: int
    answers: Dict[str, Any]
    time_taken_minutes: int | None = None


class TestResultResponse(BaseModel):
    """Test result response model."""
    id: int
    test_id: int
    score: float
    total_questions: int
    correct_answers: int
    status: str
    completed_at: datetime | None
    
    class Config:
        from_attributes = True


@router.get("/", response_model=List[TestResponse])
async def get_tests(
    test_type: str | None = None,
    category: str | None = None,
    db: Session = Depends(get_db)
):
    """Get available tests."""
    query = db.query(Test).filter(Test.is_active == True)
    
    if test_type:
        query = query.filter(Test.test_type == test_type)
    if category:
        query = query.filter(Test.category == category)
    
    tests = query.all()
    return tests


@router.get("/{test_id}", response_model=TestResponse)
async def get_test(
    test_id: int,
    db: Session = Depends(get_db)
):
    """Get test by ID."""
    test = db.query(Test).filter(Test.id == test_id).first()
    if not test:
        raise HTTPException(status_code=404, detail="Test no encontrado")
    return test


@router.get("/{test_id}/questions", response_model=List[QuestionResponse])
async def get_test_questions(
    test_id: int,
    db: Session = Depends(get_db)
):
    """Get questions for a test."""
    test = db.query(Test).filter(Test.id == test_id).first()
    if not test:
        raise HTTPException(status_code=404, detail="Test no encontrado")
    
    questions = db.query(TestQuestion).filter(
        TestQuestion.test_id == test_id
    ).order_by(TestQuestion.order).all()
    
    return questions


@router.post("/submit", response_model=TestResultResponse)
async def submit_test(
    submission: TestSubmission,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit test answers and get results."""
    test = db.query(Test).filter(Test.id == submission.test_id).first()
    if not test:
        raise HTTPException(status_code=404, detail="Test no encontrado")
    
    # Get questions
    questions = db.query(TestQuestion).filter(
        TestQuestion.test_id == submission.test_id
    ).all()
    
    # Calculate score
    total_score = 0.0
    max_score = 0.0
    correct_answers = 0
    
    for question in questions:
        max_score += question.points * question.weight
        answer = submission.answers.get(str(question.id))
        
        if answer and answer == question.correct_answer:
            total_score += question.points * question.weight
            correct_answers += 1
    
    final_score = (total_score / max_score * 100) if max_score > 0 else 0
    
    # Create test result
    test_result = TestResult(
        test_id=submission.test_id,
        student_id=current_user.id,
        score=final_score,
        total_questions=len(questions),
        correct_answers=correct_answers,
        answers=submission.answers,
        time_taken_minutes=submission.time_taken_minutes,
        completion_percentage=100.0,
        status="completed",
        completed_at=datetime.utcnow()
    )
    
    try:
        db.add(test_result)
        db.commit()
        db.refresh(test_result)
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al guardar resultado de test: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error al guardar resultado: {str(e)}")
    
    # Analyze results if it's a learning style test
    try:
        if test.test_type == "learning_style":
            await analyze_learning_style_results(test_result, submission.answers, db)
        elif test.test_type == "cognitive":
            await analyze_cognitive_results(test_result, submission.answers, db)
    except Exception as e:
        import logging
        logging.error(f"Error al analizar resultados: {str(e)}")
        # No hacemos rollback aquí porque el test_result ya se guardó
    
    return test_result


async def analyze_learning_style_results(
    test_result: TestResult,
    answers: Dict[str, Any],
    db: Session
):
    """Analyze learning style from test results."""
    # Get AI analysis
    analysis = await ai_service.analyze_learning_style(answers, [])
    
    # Create learning style record
    learning_style = LearningStyle(
        student_id=test_result.student_id,
        test_result_id=test_result.id,
        style_type=analysis["style_type"],
        style_category=analysis.get("style_category", "VARK"),
        visual_score=analysis.get("visual_score", 0.0),
        auditory_score=analysis.get("auditory_score", 0.0),
        kinesthetic_score=analysis.get("kinesthetic_score", 0.0),
        reading_score=analysis.get("reading_score", 0.0),
        confidence=analysis.get("confidence", 0.0),
        description=analysis.get("description"),
        details=analysis
    )
    
    try:
        db.add(learning_style)
        db.commit()
        db.refresh(learning_style)
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al guardar estilo de aprendizaje: {str(e)}")
        raise Exception(f"Error al guardar estilo de aprendizaje: {str(e)}")
    
    # Generate recommendations
    try:
        await generate_recommendations_for_student(
            test_result.student_id,
            learning_style,
            [],
            db
        )
    except Exception as e:
        import logging
        logging.error(f"Error al generar recomendaciones: {str(e)}")
        # No hacemos rollback porque el learning_style ya se guardó


async def analyze_cognitive_results(
    test_result: TestResult,
    answers: Dict[str, Any],
    db: Session
):
    """Analyze cognitive difficulties from test results."""
    # Detect difficulties
    error_patterns = extract_error_patterns(answers, test_result)
    difficulties = await ai_service.detect_cognitive_difficulties(
        {"test_result_id": test_result.id, "answers": answers},
        error_patterns
    )
    
    # Create difficulty records
    try:
        for difficulty_data in difficulties:
            cognitive_difficulty = CognitiveDifficulty(
                student_id=test_result.student_id,
                test_result_id=test_result.id,
                difficulty_type=difficulty_data["difficulty_type"],
                severity=difficulty_data["severity"],
                severity_score=difficulty_data["severity_score"],
                description=difficulty_data.get("description"),
                detected_patterns=difficulty_data.get("detected_patterns", []),
                suggested_interventions=difficulty_data.get("suggested_interventions")
            )
            db.add(cognitive_difficulty)
        
        db.commit()
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al guardar dificultades cognitivas: {str(e)}")
        raise Exception(f"Error al guardar dificultades cognitivas: {str(e)}")


def extract_error_patterns(
    answers: Dict[str, Any],
    test_result: TestResult
) -> List[Dict[str, Any]]:
    """Extract error patterns from answers."""
    # Simplified error pattern extraction
    # In production, this would analyze actual errors
    patterns = []
    
    # Mock patterns based on score
    if test_result.score < 50:
        patterns.append({
            "type": "concept_misunderstanding",
            "frequency": 5,
            "severity": "high"
        })
    
    return patterns


async def generate_recommendations_for_student(
    student_id: int,
    learning_style: LearningStyle,
    cognitive_difficulties: List[CognitiveDifficulty],
    db: Session
):
    """Generate recommendations for a student."""
    from app.models.recommendation import Recommendation
    
    learning_style_dict = {
        "style_type": learning_style.style_type,
        "visual_score": learning_style.visual_score,
        "auditory_score": learning_style.auditory_score,
        "kinesthetic_score": learning_style.kinesthetic_score,
        "reading_score": learning_style.reading_score
    }
    
    difficulties_dict = [
        {
            "difficulty_type": d.difficulty_type,
            "severity": d.severity,
            "severity_score": d.severity_score
        }
        for d in cognitive_difficulties
    ]
    
    recommendations = await ai_service.generate_recommendations(
        learning_style_dict,
        difficulties_dict,
        {"student_id": student_id}
    )
    
    try:
        for rec_data in recommendations:
            recommendation = Recommendation(
                student_id=student_id,
                learning_style_id=learning_style.id,
                title=rec_data["title"],
                description=rec_data["description"],
                category=rec_data["category"],
                priority=rec_data.get("priority", 5),
                estimated_impact=rec_data.get("estimated_impact", 0.5),
                resources=rec_data.get("resources"),
                ai_model_used="rule_based"
            )
            db.add(recommendation)
        
        db.commit()
    except Exception as e:
        db.rollback()
        import logging
        logging.error(f"Error al guardar recomendaciones: {str(e)}")
        raise Exception(f"Error al guardar recomendaciones: {str(e)}")


@router.get("/results/{result_id}", response_model=TestResultResponse)
async def get_test_result(
    result_id: int,
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get test result by ID."""
    result = db.query(TestResult).filter(TestResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Resultado no encontrado")
    
    if result.student_id != current_user.id and current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="No autorizado")
    
    return result


@router.get("/results/student/me", response_model=List[TestResultResponse])
async def get_my_test_results(
    current_user: Student = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's test results."""
    results = db.query(TestResult).filter(
        TestResult.student_id == current_user.id
    ).order_by(TestResult.created_at.desc()).all()
    
    return results

