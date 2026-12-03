from typing import Optional, List, Dict, Any
from src.backend.repositorio.recurso_repositorio import RecursoRepositorio

class RecursoService:
    def __init__(self):
        self.recurso_repositorio = RecursoRepositorio()
    
    def obtener_todos(self) -> List[Dict[str, Any]]:
        """Obtiene todos los recursos"""
        return self.recurso_repositorio.obtener_todos()
    
    def obtener_por_id(self, recurso_id: int) -> Optional[Dict[str, Any]]:
        """Obtiene un recurso por su ID"""
        return self.recurso_repositorio.obtener_por_id(recurso_id)
    
    def crear_recurso(self, titulo: str, asignatura: str, descripcion: str, 
                     url: str, universidad_id: int, categoria_id: int, 
                     tipo_id: int, usuario_id: int) -> Optional[Dict[str, Any]]:
        """Crea un nuevo recurso"""
        try:
            nuevo_id = self.recurso_repositorio.crear(
                titulo=titulo,
                asignatura=asignatura,
                descripcion=descripcion,
                url=url,
                universidad_id=universidad_id,
                categoria_id=categoria_id,
                tipo_id=tipo_id,
                usuario_id=usuario_id
            )
            
            if nuevo_id:
                return {
                    "id": nuevo_id,
                    "titulo": titulo,
                    "asignatura": asignatura,
                    "descripcion": descripcion,
                    "url": url,
                    "universidad_id": universidad_id,
                    "categoria_id": categoria_id,
                    "tipo_id": tipo_id,
                    "usuario_id": usuario_id,
                    "mensaje": "Recurso creado exitosamente"
                }
            else:
                return {"error": "Error al crear el recurso"}
        except Exception as e:
            return {"error": f"Error al crear recurso: {str(e)}"}
    
    def actualizar_recurso(self, recurso_id: int, titulo: str, asignatura: str,
                          descripcion: str, url: str, universidad_id: int,
                          categoria_id: int, tipo_id: int) -> Optional[Dict[str, Any]]:
        """Actualiza un recurso existente"""
        try:
            actualizado = self.recurso_repositorio.actualizar(
                recurso_id=recurso_id,
                titulo=titulo,
                asignatura=asignatura,
                descripcion=descripcion,
                url=url,
                universidad_id=universidad_id,
                categoria_id=categoria_id,
                tipo_id=tipo_id
            )
            
            if actualizado:
                return {"mensaje": "Recurso actualizado exitosamente"}
            else:
                return {"error": "Recurso no encontrado o no se pudo actualizar"}
        except Exception as e:
            return {"error": f"Error al actualizar recurso: {str(e)}"}
    
    def eliminar_recurso(self, recurso_id: int) -> Optional[Dict[str, Any]]:
        """Elimina un recurso"""
        try:
            eliminado = self.recurso_repositorio.eliminar(recurso_id)
            
            if eliminado:
                return {"mensaje": "Recurso eliminado exitosamente"}
            else:
                return {"error": "Recurso no encontrado o no se pudo eliminar"}
        except Exception as e:
            return {"error": f"Error al eliminar recurso: {str(e)}"}
    
    def obtener_por_universidad(self, universidad_id: int) -> List[Dict[str, Any]]:
        """Obtiene recursos filtrados por universidad"""
        return self.recurso_repositorio.obtener_por_universidad(universidad_id)