-- Seed script to create the Learning Style Test
-- Run this after creating the database schema

USE learning_assistant_db;

-- Insert Learning Style Test
INSERT INTO tests (title, description, test_type, category, duration_minutes, total_questions, is_active, created_at)
VALUES (
    'Test de Estilo de Aprendizaje VARK',
    'Identifica tu estilo de aprendizaje predominante: Visual, Auditivo, Kinestésico o Lectura/Escritura. Este test te ayudará a entender cómo aprendes mejor y recibir recomendaciones personalizadas.',
    'learning_style',
    'programming',
    10,
    8,
    TRUE,
    NOW()
);

-- Get the test ID (assuming it's the first test or use LAST_INSERT_ID())
SET @test_id = LAST_INSERT_ID();

-- Insert test questions
INSERT INTO test_questions (test_id, question_text, question_type, options, correct_answer, points, weight, `order`, category, created_at)
VALUES
(@test_id, 'Cuando aprendo un nuevo concepto de programación, prefiero:', 'multiple_choice', 
 JSON_OBJECT(
   'a', 'Ver diagramas y visualizaciones del código',
   'b', 'Escuchar explicaciones o podcasts sobre el tema',
   'c', 'Escribir y ejecutar código yo mismo',
   'd', 'Leer documentación y artículos técnicos'
 ), NULL, 1.0, 1.0, 1, 'learning_preference', NOW()),

(@test_id, 'Para recordar la sintaxis de un lenguaje, me resulta más fácil:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Ver ejemplos visuales con colores y formato',
   'b', 'Escuchar a alguien explicándolo en voz alta',
   'c', 'Escribir código repetidamente hasta memorizarlo',
   'd', 'Leer la documentación oficial varias veces'
 ), NULL, 1.0, 1.0, 2, 'memory', NOW()),

(@test_id, 'Cuando tengo un error en mi código, primero:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Busco visualmente el problema en el código',
   'b', 'Pregunto a alguien o explico el problema en voz alta',
   'c', 'Pruebo diferentes soluciones ejecutando el código',
   'd', 'Busco el error en documentación o foros'
 ), NULL, 1.0, 1.0, 3, 'problem_solving', NOW()),

(@test_id, 'Para entender un algoritmo complejo:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Necesito ver un diagrama de flujo o animación',
   'b', 'Prefiero que alguien me lo explique paso a paso',
   'c', 'Lo implemento y lo pruebo con diferentes casos',
   'd', 'Leo el pseudocódigo y la explicación escrita'
 ), NULL, 1.0, 1.0, 4, 'understanding', NOW()),

(@test_id, 'Cuando estudio para un examen de programación:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Creo mapas mentales y diagramas visuales',
   'b', 'Grabó explicaciones y las escucho',
   'c', 'Resuelvo muchos ejercicios prácticos',
   'd', 'Reviso apuntes y libros de texto'
 ), NULL, 1.0, 1.0, 5, 'study_method', NOW()),

(@test_id, 'Para aprender una nueva librería o framework:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Veo tutoriales en video con ejemplos visuales',
   'b', 'Escucho podcasts o charlas sobre el tema',
   'c', 'Sigo un tutorial práctico paso a paso',
   'd', 'Leo la documentación oficial completa'
 ), NULL, 1.0, 1.0, 6, 'learning_new_tech', NOW()),

(@test_id, 'Cuando trabajo en un proyecto en equipo:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Prefiero usar herramientas visuales como diagramas',
   'b', 'Disfruto las reuniones y discusiones en voz alta',
   'c', 'Me gusta trabajar directamente en el código',
   'd', 'Prefiero documentar todo por escrito'
 ), NULL, 1.0, 1.0, 7, 'teamwork', NOW()),

(@test_id, 'Para memorizar conceptos de programación:', 'multiple_choice',
 JSON_OBJECT(
   'a', 'Uso flashcards con colores e imágenes',
   'b', 'Repito los conceptos en voz alta',
   'c', 'Practico escribiendo código',
   'd', 'Escribo resúmenes y los releo'
 ), NULL, 1.0, 1.0, 8, 'memorization', NOW());

-- Update test total_questions count
UPDATE tests SET total_questions = 8 WHERE id = @test_id;

