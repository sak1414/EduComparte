from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Schema para crear recurso (ahora usa IDs)
class RecursoCrear(BaseModel):
    titulo: str
    asignatura: str
    descripcion: str
    url: str
    universidad_id: int    # Cambiado de universidad: str
    categoria_id: int      # Cambiado de categoria: str
    tipo_id: int           # Cambiado de tipo: str
    usuario_id: int        # Nuevo: el usuario que sube el recurso

# Schema para actualizar recurso (todos los campos opcionales excepto id)
class RecursoActualizar(BaseModel):
    titulo: Optional[str] = None
    asignatura: Optional[str] = None
    descripcion: Optional[str] = None
    url: Optional[str] = None
    universidad_id: Optional[int] = None
    categoria_id: Optional[int] = None
    tipo_id: Optional[int] = None

# Schema para respuesta de recurso (incluye nombres relacionados)
class RecursoRespuesta(BaseModel):
    id: int
    titulo: str
    asignatura: str
    descripcion: str
    url: str
    universidad_id: int
    categoria_id: int
    tipo_id: int
    usuario_id: int
    fecha_creacion: Optional[datetime] = None
    
    class Config:
        from_attributes = True