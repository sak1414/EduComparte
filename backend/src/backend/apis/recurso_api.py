from fastapi import APIRouter, HTTPException
from typing import List
from src.backend.schemas.recurso import RecursoCrear, RecursoActualizar, RecursoRespuesta
from src.backend.services.recurso_service import RecursoService

router = APIRouter(prefix="/api/recursos", tags=["Recursos"])
recurso_service = RecursoService()

@router.get("/", response_model=List[RecursoRespuesta])
def obtener_todos_recursos():
    """Obtiene todos los recursos"""
    return recurso_service.obtener_todos()

@router.get("/{recurso_id}", response_model=RecursoRespuesta)
def obtener_recurso_por_id(recurso_id: int):
    """Obtiene un recurso por su ID"""
    recurso = recurso_service.obtener_por_id(recurso_id)
    
    if not recurso:
        raise HTTPException(status_code=404, detail="Recurso no encontrado")
    
    return recurso

@router.post("/", status_code=201, response_model=RecursoRespuesta)
def crear_recurso(recurso: RecursoCrear):
    """Crea un nuevo recurso"""
    resultado = recurso_service.crear_recurso(
        titulo=recurso.titulo,
        asignatura=recurso.asignatura,
        descripcion=recurso.descripcion,
        url=recurso.url,
        universidad_id=recurso.universidad_id,
        categoria_id=recurso.categoria_id,
        tipo_id=recurso.tipo_id,
        usuario_id=recurso.usuario_id
    )
    
    if "error" in resultado:
        raise HTTPException(status_code=400, detail=resultado["error"])
    
    return resultado

@router.put("/{recurso_id}", response_model=RecursoRespuesta)
def actualizar_recurso(recurso_id: int, recurso: RecursoActualizar):
    """Actualiza un recurso existente"""
    # Obtener el recurso actual para mantener los campos no modificados
    recurso_actual = recurso_service.obtener_por_id(recurso_id)
    
    if not recurso_actual:
        raise HTTPException(status_code=404, detail="Recurso no encontrado")
    
    # Usar los valores nuevos o mantener los actuales
    titulo = recurso.titulo if recurso.titulo is not None else recurso_actual["titulo"]
    asignatura = recurso.asignatura if recurso.asignatura is not None else recurso_actual["asignatura"]
    descripcion = recurso.descripcion if recurso.descripcion is not None else recurso_actual["descripcion"]
    url = recurso.url if recurso.url is not None else recurso_actual["url"]
    universidad_id = recurso.universidad_id if recurso.universidad_id is not None else recurso_actual["universidad_id"]
    categoria_id = recurso.categoria_id if recurso.categoria_id is not None else recurso_actual["categoria_id"]
    tipo_id = recurso.tipo_id if recurso.tipo_id is not None else recurso_actual["tipo_id"]
    
    resultado = recurso_service.actualizar_recurso(
        recurso_id=recurso_id,
        titulo=titulo,
        asignatura=asignatura,
        descripcion=descripcion,
        url=url,
        universidad_id=universidad_id,
        categoria_id=categoria_id,
        tipo_id=tipo_id
    )
    
    if "error" in resultado:
        raise HTTPException(status_code=400, detail=resultado["error"])
    
    return recurso_service.obtener_por_id(recurso_id)

@router.delete("/{recurso_id}")
def eliminar_recurso(recurso_id: int):
    """Elimina un recurso"""
    resultado = recurso_service.eliminar_recurso(recurso_id)
    
    if "error" in resultado:
        raise HTTPException(status_code=400, detail=resultado["error"])
    
    return resultado

@router.get("/universidad/{universidad_id}", response_model=List[RecursoRespuesta])
def obtener_recursos_por_universidad(universidad_id: int):
    """Obtiene recursos filtrados por universidad"""
    return recurso_service.obtener_por_universidad(universidad_id)