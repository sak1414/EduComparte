from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
import jwt
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from typing import Optional, Dict, Any

# Importar repositorio de USUARIOS (NO de recursos)
from src.backend.repositorio.usuario_repositorio import UsuarioRepositorio

# Cargar variables de entorno
load_dotenv()

class AuthService:
    def __init__(self):
        self.ph = PasswordHasher()
        self.secret_key = os.getenv("JWT_SECRET_KEY", "educomparte_secreto_2024_huancayo")
        self.algorithm = "HS256"
        self.expiration_hours = 24
        self.usuario_repositorio = UsuarioRepositorio()
    
    def hash_password(self, password: str) -> str:
        """Hashea la contraseña usando Argon2"""
        return self.ph.hash(password)
    
    def verify_password(self, hashed_password: str, plain_password: str) -> bool:
        """Verifica si la contraseña coincide con el hash"""
        try:
            self.ph.verify(hashed_password, plain_password)
            return True
        except VerifyMismatchError:
            return False
    
    def crear_token(self, usuario_id: int, correo: str) -> str:
        """Genera un JWT token"""
        payload = {
            "usuario_id": usuario_id,
            "correo": correo,
            "exp": datetime.utcnow() + timedelta(hours=self.expiration_hours),
            "iat": datetime.utcnow()
        }
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        return token
    
    def registrar_usuario(self, nombre: str, correo: str, contrasena: str, 
                         universidad_id: int, rol_id: int) -> Optional[Dict[str, Any]]:
        """Registra un nuevo usuario"""
        try:
            # Verificar si el correo ya existe
            usuario_existente = self.usuario_repositorio.buscar_por_correo(correo)
            if usuario_existente:
                return {"error": "El correo ya está registrado"}
            
            # Hashear la contraseña
            contrasena_hash = self.hash_password(contrasena)
            
            # Crear usuario en la base de datos
            nuevo_id = self.usuario_repositorio.crear_usuario(
                nombre=nombre,
                correo=correo,
                contrasena=contrasena_hash,
                universidad_id=universidad_id,
                rol_id=rol_id
            )
            
            if nuevo_id:
                return {
                    "id": nuevo_id,
                    "nombre": nombre,
                    "correo": correo,
                    "universidad_id": universidad_id,
                    "rol_id": rol_id,
                    "mensaje": "Usuario registrado exitosamente"
                }
            else:
                return {"error": "Error al crear el usuario"}
        except Exception as e:
            return {"error": f"Error en el registro: {str(e)}"}
    
    def login(self, correo: str, contrasena: str) -> Optional[Dict[str, Any]]:
        """Inicia sesión y genera token JWT"""
        try:
            # Buscar usuario por correo
            usuario = self.usuario_repositorio.buscar_por_correo(correo)
            
            if not usuario:
                return {"error": "Credenciales incorrectas"}
            
            # Verificar contraseña
            if not self.verify_password(usuario["contrasena"], contrasena):
                return {"error": "Credenciales incorrectas"}
            
            # Generar token
            token = self.crear_token(usuario["id"], usuario["correo"])
            
            return {
                "access_token": token,
                "token_type": "bearer",
                "usuario": {
                    "id": usuario["id"],
                    "nombre": usuario["nombre"],
                    "correo": usuario["correo"],
                    "universidad_id": usuario["universidad_id"],
                    "rol_id": usuario["rol_id"]
                }
            }
        except Exception as e:
            return {"error": f"Error en el login: {str(e)}"}
    
    def obtener_todos_usuarios(self):
        """Obtiene todos los usuarios"""
        return self.usuario_repositorio.obtener_todos()
    
    def obtener_usuario_por_id(self, usuario_id: int):
        """Obtiene un usuario por su ID"""
        return self.usuario_repositorio.obtener_por_id(usuario_id)