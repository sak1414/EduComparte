from pydantic import BaseModel, EmailStr
from typing import Optional

# Schema para registro de usuario (ahora usa IDs)
class UsuarioRegistro(BaseModel):
    nombre: str
    correo: EmailStr
    contrasena: str
    universidad_id: int  # Cambiado de universidad: str
    rol_id: int = 1      # Cambiado de rol: str, default 1 = estudiante

# Schema para login (sin cambios)
class UsuarioLogin(BaseModel):
    correo: EmailStr
    contrasena: str

# Schema para respuesta de token (sin cambios)
class Token(BaseModel):
    access_token: str
    token_type: str

# Schema para respuesta de usuario (ahora incluye nombres relacionados)
class UsuarioRespuesta(BaseModel):
    id: int
    nombre: str
    correo: str
    universidad_id: int
    rol_id: int
    
    class Config:
        from_attributes = True