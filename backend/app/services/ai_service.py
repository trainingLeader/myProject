"""
AI service for HuggingFace integration and analysis.
"""
import httpx
import json
from typing import Dict, List, Any, Optional
from app.core.config import settings


class AIService:
    """Service for AI-powered analysis using HuggingFace models."""
    
    def __init__(self):
        self.api_url = settings.HUGGINGFACE_API_URL
        self.api_token = settings.HUGGINGFACE_API_TOKEN
        self.headers = {
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json"
        }
    
    async def analyze_learning_style(
        self,
        test_answers: Dict[str, Any],
        student_responses: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Analyze learning style from test results.
        
        Args:
            test_answers: Dictionary of test answers
            student_responses: List of student response patterns
            
        Returns:
            Dictionary with learning style analysis
        """
        # Prepare data for analysis
        analysis_data = {
            "answers": test_answers,
            "responses": student_responses,
            "task": "learning_style_classification"
        }
        
        # Use a text classification model for learning style
        model_name = "distilbert-base-uncased"  # Can be changed to a fine-tuned model
        
        try:
            # For now, return a mock analysis
            # In production, this would call HuggingFace API
            return await self._mock_learning_style_analysis(test_answers)
        except Exception as e:
            # Fallback to rule-based analysis
            return self._rule_based_learning_style_analysis(test_answers)
    
    async def detect_cognitive_difficulties(
        self,
        test_results: Dict[str, Any],
        error_patterns: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Detect cognitive difficulties from test results and error patterns.
        
        Args:
            test_results: Test result data
            error_patterns: Patterns of errors made
            
        Returns:
            List of detected cognitive difficulties
        """
        try:
            # Analyze error patterns
            difficulties = []
            
            # Rule-based detection (can be enhanced with ML)
            for pattern in error_patterns:
                difficulty = self._analyze_error_pattern(pattern)
                if difficulty:
                    difficulties.append(difficulty)
            
            return difficulties
        except Exception as e:
            return []
    
    async def generate_recommendations(
        self,
        learning_style: Dict[str, Any],
        cognitive_difficulties: List[Dict[str, Any]],
        student_profile: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Generate personalized study recommendations.
        
        Args:
            learning_style: Student's learning style
            cognitive_difficulties: Detected difficulties
            student_profile: Student profile information
            
        Returns:
            List of personalized recommendations
        """
        recommendations = []
        
        # Generate recommendations based on learning style
        style_recommendations = self._generate_style_based_recommendations(
            learning_style
        )
        recommendations.extend(style_recommendations)
        
        # Generate recommendations for cognitive difficulties
        difficulty_recommendations = self._generate_difficulty_recommendations(
            cognitive_difficulties
        )
        recommendations.extend(difficulty_recommendations)
        
        return recommendations
    
    async def _mock_learning_style_analysis(
        self,
        test_answers: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Mock learning style analysis (for development)."""
        # Simple scoring based on answer patterns
        visual_score = 0.0
        auditory_score = 0.0
        kinesthetic_score = 0.0
        reading_score = 0.0
        
        # Analyze answers (simplified logic)
        for answer in test_answers.values():
            if isinstance(answer, str):
                answer_lower = answer.lower()
                if "visual" in answer_lower or "ver" in answer_lower:
                    visual_score += 1
                elif "auditory" in answer_lower or "escuchar" in answer_lower:
                    auditory_score += 1
                elif "kinesthetic" in answer_lower or "hacer" in answer_lower:
                    kinesthetic_score += 1
                elif "leer" in answer_lower or "reading" in answer_lower:
                    reading_score += 1
        
        total = visual_score + auditory_score + kinesthetic_score + reading_score
        if total > 0:
            visual_score /= total
            auditory_score /= total
            kinesthetic_score /= total
            reading_score /= total
        
        # Determine primary style
        scores = {
            "visual": visual_score,
            "auditory": auditory_score,
            "kinesthetic": kinesthetic_score,
            "reading": reading_score
        }
        primary_style = max(scores, key=scores.get)
        
        return {
            "style_type": primary_style,
            "style_category": "VARK",
            "visual_score": visual_score,
            "auditory_score": auditory_score,
            "kinesthetic_score": kinesthetic_score,
            "reading_score": reading_score,
            "confidence": max(scores.values()),
            "description": f"Estilo de aprendizaje predominante: {primary_style}"
        }
    
    def _rule_based_learning_style_analysis(
        self,
        test_answers: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Rule-based learning style analysis (fallback)."""
        return self._mock_learning_style_analysis(test_answers)
    
    def _analyze_error_pattern(
        self,
        pattern: Dict[str, Any]
    ) -> Optional[Dict[str, Any]]:
        """Analyze a single error pattern for cognitive difficulties."""
        error_type = pattern.get("type", "")
        frequency = pattern.get("frequency", 0)
        
        if frequency < 2:  # Threshold for detection
            return None
        
        difficulty_mapping = {
            "syntax_error": "attention",
            "logic_error": "logic",
            "concept_misunderstanding": "abstraction",
            "memory_error": "memory"
        }
        
        difficulty_type = difficulty_mapping.get(error_type, "general")
        
        return {
            "difficulty_type": difficulty_type,
            "severity": "medium" if frequency < 5 else "high",
            "severity_score": min(frequency / 10.0, 1.0),
            "description": f"Dificultad detectada en: {difficulty_type}",
            "detected_patterns": [pattern]
        }
    
    def _generate_style_based_recommendations(
        self,
        learning_style: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate recommendations based on learning style."""
        style_type = learning_style.get("style_type", "")
        recommendations = []
        
        style_recommendations_map = {
            "visual": {
                "title": "Usa diagramas y visualizaciones",
                "description": "Crea diagramas de flujo, mapas mentales y visualizaciones de código para mejorar tu comprensión.",
                "category": "study_method",
                "priority": 8,
                "resources": [
                    {"type": "tool", "name": "Draw.io", "url": "https://app.diagrams.net/"},
                    {"type": "tool", "name": "Miro", "url": "https://miro.com/"}
                ]
            },
            "auditory": {
                "title": "Explica conceptos en voz alta",
                "description": "Practica explicando código y conceptos en voz alta. Usa grabaciones y podcasts educativos.",
                "category": "study_method",
                "priority": 8,
                "resources": [
                    {"type": "technique", "name": "Técnica Feynman", "description": "Explica como si enseñaras a alguien más"}
                ]
            },
            "kinesthetic": {
                "title": "Aprende haciendo proyectos",
                "description": "Construye proyectos prácticos y experimenta con código. La práctica activa es clave.",
                "category": "study_method",
                "priority": 9,
                "resources": [
                    {"type": "platform", "name": "GitHub", "url": "https://github.com/"},
                    {"type": "platform", "name": "CodePen", "url": "https://codepen.io/"}
                ]
            },
            "reading": {
                "title": "Lee documentación y código",
                "description": "Dedica tiempo a leer código fuente, documentación técnica y artículos de programación.",
                "category": "study_method",
                "priority": 7,
                "resources": [
                    {"type": "platform", "name": "MDN Web Docs", "url": "https://developer.mozilla.org/"},
                    {"type": "platform", "name": "Dev.to", "url": "https://dev.to/"}
                ]
            }
        }
        
        if style_type in style_recommendations_map:
            recommendations.append(style_recommendations_map[style_type])
        
        return recommendations
    
    def _generate_difficulty_recommendations(
        self,
        cognitive_difficulties: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate recommendations for cognitive difficulties."""
        recommendations = []
        
        for difficulty in cognitive_difficulties:
            difficulty_type = difficulty.get("difficulty_type", "")
            severity = difficulty.get("severity", "medium")
            
            difficulty_recommendations_map = {
                "abstraction": {
                    "title": "Trabaja con ejemplos concretos",
                    "description": "Comienza con ejemplos específicos antes de generalizar conceptos abstractos.",
                    "category": "technique",
                    "priority": 9 if severity == "high" else 7
                },
                "logic": {
                    "title": "Practica resolución de problemas paso a paso",
                    "description": "Divide problemas complejos en pasos más pequeños y trabaja la lógica sistemáticamente.",
                    "category": "technique",
                    "priority": 9 if severity == "high" else 7
                },
                "memory": {
                    "title": "Usa técnicas de repetición espaciada",
                    "description": "Revisa conceptos regularmente usando técnicas como flashcards y repetición espaciada.",
                    "category": "technique",
                    "priority": 8 if severity == "high" else 6
                },
                "attention": {
                    "title": "Mejora tu enfoque y reduce distracciones",
                    "description": "Usa técnicas Pomodoro y crea un ambiente de estudio libre de distracciones.",
                    "category": "technique",
                    "priority": 7 if severity == "high" else 5
                }
            }
            
            if difficulty_type in difficulty_recommendations_map:
                rec = difficulty_recommendations_map[difficulty_type].copy()
                rec["estimated_impact"] = 0.7 if severity == "high" else 0.5
                recommendations.append(rec)
        
        return recommendations


# Singleton instance
ai_service = AIService()

