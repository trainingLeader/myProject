#!/usr/bin/env python3
"""
Script de diagnóstico de base de datos
Verifica la conexión y configuración de la base de datos
"""

import sys
import os
from pathlib import Path

# Agregar el directorio raíz al path
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy import create_engine, text
from app.core.config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_database_connection():
    """Prueba la conexión a la base de datos"""
    print("\n" + "="*60)
    print("  DIAGNÓSTICO DE BASE DE DATOS")
    print("="*60)
    
    # 1. Verificar configuración
    print("\n1. Verificando configuración...")
    try:
        db_url = settings.DATABASE_URL
        print(f"   ✅ DATABASE_URL configurado: {db_url.split('@')[1] if '@' in db_url else 'Oculto'}")
    except Exception as e:
        print(f"   ❌ Error al leer configuración: {e}")
        return False
    
    # 2. Probar conexión
    print("\n2. Probando conexión...")
    try:
        engine = create_engine(db_url, pool_pre_ping=True)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("   ✅ Conexión exitosa")
    except Exception as e:
        print(f"   ❌ Error de conexión: {e}")
        print("\n   Posibles causas:")
        print("   - MySQL no está corriendo")
        print("   - Credenciales incorrectas en .env")
        print("   - Base de datos no existe")
        return False
    
    # 3. Verificar base de datos
    print("\n3. Verificando base de datos...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT DATABASE()"))
            db_name = result.scalar()
            print(f"   ✅ Base de datos actual: {db_name}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    # 4. Verificar tablas
    print("\n4. Verificando tablas...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            required_tables = ['students', 'tests', 'test_results', 'learning_styles']
            
            print(f"   Tablas encontradas: {len(tables)}")
            for table in required_tables:
                if table in tables:
                    print(f"   ✅ {table}")
                else:
                    print(f"   ❌ {table} - NO ENCONTRADA")
            
            if not all(t in tables for t in required_tables):
                print("\n   ⚠️  Faltan tablas. Ejecuta: mysql -u root -p < database/schema.sql")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    # 5. Verificar estructura de tabla students
    print("\n5. Verificando estructura de tabla 'students'...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("DESCRIBE students"))
            columns = {row[0]: row[1] for row in result}
            
            required_columns = ['id', 'firebase_uid', 'email', 'full_name', 'role']
            for col in required_columns:
                if col in columns:
                    print(f"   ✅ {col}: {columns[col]}")
                else:
                    print(f"   ❌ {col} - NO ENCONTRADO")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    # 6. Contar registros
    print("\n6. Contando registros...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT COUNT(*) FROM students"))
            count = result.scalar()
            print(f"   ✅ Estudiantes: {count}")
            
            result = conn.execute(text("SELECT COUNT(*) FROM test_results"))
            count = result.scalar()
            print(f"   ✅ Resultados de tests: {count}")
            
            result = conn.execute(text("SELECT COUNT(*) FROM learning_styles"))
            count = result.scalar()
            print(f"   ✅ Estilos de aprendizaje: {count}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False
    
    print("\n" + "="*60)
    print("  DIAGNÓSTICO COMPLETADO")
    print("="*60 + "\n")
    
    return True

if __name__ == "__main__":
    try:
        success = test_database_connection()
        sys.exit(0 if success else 1)
    except Exception as e:
        logger.error(f"Error fatal: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

