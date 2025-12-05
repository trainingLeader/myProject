#!/usr/bin/env python3
"""
Script de verificación rápida del módulo de Teacher
Ejecuta este script para verificar que todo esté configurado correctamente.
"""

import os
import sys
import subprocess
from pathlib import Path

def print_header(text):
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60)

def print_success(text):
    print(f"✅ {text}")

def print_error(text):
    print(f"❌ {text}")

def print_warning(text):
    print(f"⚠️  {text}")

def check_file_exists(filepath, description):
    """Verifica que un archivo exista"""
    if os.path.exists(filepath):
        print_success(f"{description}: {filepath}")
        return True
    else:
        print_error(f"{description} NO encontrado: {filepath}")
        return False

def check_backend_files():
    """Verifica archivos del backend"""
    print_header("VERIFICANDO BACKEND")
    
    files_to_check = [
        ("backend/app/api/v1/admin.py", "Endpoints de admin/teacher"),
        ("backend/app/api/v1/auth.py", "Autenticación"),
        ("backend/app/api/v1/students.py", "Endpoints de estudiantes"),
        ("backend/app/models/student.py", "Modelo de estudiante"),
        ("backend/main.py", "Aplicación principal"),
    ]
    
    all_exist = True
    for filepath, description in files_to_check:
        if not check_file_exists(filepath, description):
            all_exist = False
    
    return all_exist

def check_frontend_files():
    """Verifica archivos del frontend"""
    print_header("VERIFICANDO FRONTEND")
    
    files_to_check = [
        ("frontend/src/pages/TeacherDashboardPage.tsx", "Página del panel docente"),
        ("frontend/src/components/layout/Layout.tsx", "Layout con navegación"),
        ("frontend/src/App.tsx", "Rutas de la aplicación"),
        ("frontend/src/config/api.ts", "Configuración de API"),
    ]
    
    all_exist = True
    for filepath, description in files_to_check:
        if not check_file_exists(filepath, description):
            all_exist = False
    
    return all_exist

def check_database_schema():
    """Verifica el esquema de la base de datos"""
    print_header("VERIFICANDO BASE DE DATOS")
    
    schema_file = "database/schema.sql"
    if check_file_exists(schema_file, "Esquema de base de datos"):
        # Leer el archivo y verificar que tenga el campo role
        try:
            with open(schema_file, 'r', encoding='utf-8') as f:
                content = f.read()
                if 'role' in content.lower():
                    print_success("Campo 'role' encontrado en el esquema")
                    return True
                else:
                    print_warning("Campo 'role' no encontrado en el esquema")
                    return False
        except Exception as e:
            print_error(f"Error al leer el esquema: {e}")
            return False
    return False

def check_dependencies():
    """Verifica dependencias instaladas"""
    print_header("VERIFICANDO DEPENDENCIAS")
    
    # Verificar backend
    backend_requirements = "backend/requirements.txt"
    if check_file_exists(backend_requirements, "Requirements del backend"):
        print_success("Requirements.txt encontrado")
    else:
        print_warning("Requirements.txt no encontrado")
    
    # Verificar frontend
    frontend_package = "frontend/package.json"
    if check_file_exists(frontend_package, "Package.json del frontend"):
        print_success("Package.json encontrado")
        
        # Verificar si node_modules existe
        if os.path.exists("frontend/node_modules"):
            print_success("node_modules instalado")
        else:
            print_warning("node_modules no encontrado. Ejecuta: cd frontend && npm install")
    else:
        print_warning("Package.json no encontrado")

def print_summary(backend_ok, frontend_ok, database_ok):
    """Imprime resumen final"""
    print_header("RESUMEN")
    
    if backend_ok:
        print_success("Backend: Archivos verificados")
    else:
        print_error("Backend: Faltan archivos")
    
    if frontend_ok:
        print_success("Frontend: Archivos verificados")
    else:
        print_error("Frontend: Faltan archivos")
    
    if database_ok:
        print_success("Base de datos: Esquema verificado")
    else:
        print_warning("Base de datos: Verifica manualmente el campo 'role'")
    
    print("\n" + "="*60)
    print("  PRÓXIMOS PASOS")
    print("="*60)
    print("\n1. Verifica que el campo 'role' exista en la tabla 'students'")
    print("2. Configura un usuario como 'teacher' en la base de datos")
    print("3. Inicia el backend: cd backend && uvicorn main:app --reload")
    print("4. Inicia el frontend: cd frontend && npm start")
    print("5. Inicia sesión con un usuario teacher y verifica el acceso")
    print("\n📚 Para más detalles, consulta: docs/GUIA_MODULO_TEACHER.md")
    print("="*60 + "\n")

def main():
    """Función principal"""
    print("\n" + "="*60)
    print("  VERIFICACIÓN DEL MÓDULO DE TEACHER")
    print("="*60)
    
    # Cambiar al directorio raíz del proyecto
    script_dir = Path(__file__).parent
    project_root = script_dir.parent
    os.chdir(project_root)
    
    # Verificaciones
    backend_ok = check_backend_files()
    frontend_ok = check_frontend_files()
    database_ok = check_database_schema()
    check_dependencies()
    
    # Resumen
    print_summary(backend_ok, frontend_ok, database_ok)

if __name__ == "__main__":
    main()

