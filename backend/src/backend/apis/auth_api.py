from fastapi import APIRouter, HTTPException
from src.backend.schemas.auth import UsuarioRegistro, UsuarioLogin, Token
from src.backend.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])
auth_service = AuthService()

@router.post("/registro", status_code=201)
def registrar_usuario(usuario: UsuarioRegistro):
    """Registra un nuevo usuario"""
    resultado = auth_service.registrar_usuario(
        nombre=usuario.nombre,
        correo=usuario.correo,
        contrasena=usuario.contrasena,
        universidad_id=usuario.universidad_id,
        rol_id=usuario.rol_id
    )
    
    if "error" in resultado:
        raise HTTPException(status_code=400, detail=resultado["error"])
    
    return resultado

@router.post("/login")
def login(credentials: UsuarioLogin):
    """Inicia sesión y genera token JWT"""
    resultado = auth_service.login(
        correo=credentials.correo,
        contrasena=credentials.contrasena
    )
    
    if "error" in resultado:
        raise HTTPException(status_code=401, detail=resultado["error"])
    
    return resultado

@router.get("/usuarios")
def obtener_todos_usuarios():
    """Obtiene todos los usuarios (solo para pruebas)"""
    return auth_service.obtener_todos_usuarios()