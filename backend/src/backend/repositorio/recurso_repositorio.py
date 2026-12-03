import pyodbc
from typing import Optional, List, Dict, Any
import os
from dotenv import load_dotenv

load_dotenv()

class RecursoRepositorio:
    def __init__(self):
        self.driver = os.getenv("DB_DRIVER")
        self.server = os.getenv("DB_SERVER")
        self.database = os.getenv("DB_NAME")
        self.trusted = os.getenv("DB_TRUSTED", "yes")
        self.connection_string = (
            f"DRIVER={self.driver};"
            f"SERVER={self.server};"
            f"DATABASE={self.database};"
            f"Trusted_Connection={self.trusted};"
        )
    
    def _get_connection(self):
        return pyodbc.connect(self.connection_string)
    
    def obtener_todos(self) -> List[Dict[str, Any]]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT r.id, r.titulo, r.asignatura, r.descripcion, r.url,
                       r.universidad_id, r.categoria_id, r.tipo_id, r.usuario_id,
                       r.fecha_creacion,
                       uni.nombre AS universidad_nombre,
                       cat.nombre AS categoria_nombre,
                       tip.nombre AS tipo_nombre,
                       u.nombre AS autor_nombre
                FROM Recursos r
                LEFT JOIN Universidades uni ON r.universidad_id = uni.id
                LEFT JOIN Categorias cat ON r.categoria_id = cat.id
                LEFT JOIN Tipos tip ON r.tipo_id = tip.id
                LEFT JOIN Usuarios u ON r.usuario_id = u.id
                ORDER BY r.fecha_creacion DESC
            """
            cursor.execute(query)
            rows = cursor.fetchall()
            
            recursos = []
            for row in rows:
                recursos.append({
                    "id": row[0],
                    "titulo": row[1],
                    "asignatura": row[2],
                    "descripcion": row[3],
                    "url": row[4],
                    "universidad_id": row[5],
                    "categoria_id": row[6],
                    "tipo_id": row[7],
                    "usuario_id": row[8],
                    "fecha_creacion": row[9],
                    "universidad": row[10],
                    "categoria": row[11],
                    "tipo": row[12],
                    "autor": row[13]
                })
            return recursos
        except Exception as e:
            print(f"Error al obtener recursos: {e}")
            return []
        finally:
            if 'conn' in locals():
                conn.close()
    
    def obtener_por_id(self, recurso_id: int) -> Optional[Dict[str, Any]]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT r.id, r.titulo, r.asignatura, r.descripcion, r.url,
                       r.universidad_id, r.categoria_id, r.tipo_id, r.usuario_id,
                       r.fecha_creacion,
                       uni.nombre AS universidad_nombre,
                       cat.nombre AS categoria_nombre,
                       tip.nombre AS tipo_nombre,
                       u.nombre AS autor_nombre
                FROM Recursos r
                LEFT JOIN Universidades uni ON r.universidad_id = uni.id
                LEFT JOIN Categorias cat ON r.categoria_id = cat.id
                LEFT JOIN Tipos tip ON r.tipo_id = tip.id
                LEFT JOIN Usuarios u ON r.usuario_id = u.id
                WHERE r.id = ?
            """
            cursor.execute(query, (recurso_id,))
            row = cursor.fetchone()
            
            if row:
                return {
                    "id": row[0],
                    "titulo": row[1],
                    "asignatura": row[2],
                    "descripcion": row[3],
                    "url": row[4],
                    "universidad_id": row[5],
                    "categoria_id": row[6],
                    "tipo_id": row[7],
                    "usuario_id": row[8],
                    "fecha_creacion": row[9],
                    "universidad": row[10],
                    "categoria": row[11],
                    "tipo": row[12],
                    "autor": row[13]
                }
            return None
        except Exception as e:
            print(f"Error al obtener recurso por ID: {e}")
            return None
        finally:
            if 'conn' in locals():
                conn.close()
    
    def crear(self, titulo: str, asignatura: str, descripcion: str, url: str,
              universidad_id: int, categoria_id: int, tipo_id: int, 
              usuario_id: int) -> Optional[int]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            
            # CORREGIDO: Usamos OUTPUT INSERTED.id en lugar de SELECT SCOPE_IDENTITY()
            query = """
                INSERT INTO Recursos (titulo, asignatura, descripcion, url, 
                                     universidad_id, categoria_id, tipo_id, usuario_id)
                OUTPUT INSERTED.id
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """
            cursor.execute(query, (titulo, asignatura, descripcion, url,
                                   universidad_id, categoria_id, tipo_id, usuario_id))
            nuevo_id = cursor.fetchone()[0]
            conn.commit()
            return nuevo_id
        except Exception as e:
            print(f"Error al crear recurso: {e}")
            return None
        finally:
            if 'conn' in locals():
                conn.close()
    
    def actualizar(self, recurso_id: int, titulo: str, asignatura: str, 
                   descripcion: str, url: str, universidad_id: int, 
                   categoria_id: int, tipo_id: int) -> bool:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                UPDATE Recursos 
                SET titulo = ?, asignatura = ?, descripcion = ?, url = ?,
                    universidad_id = ?, categoria_id = ?, tipo_id = ?
                WHERE id = ?
            """
            cursor.execute(query, (titulo, asignatura, descripcion, url,
                                   universidad_id, categoria_id, tipo_id, recurso_id))
            conn.commit()
            return cursor.rowcount > 0
        except Exception as e:
            print(f"Error al actualizar recurso: {e}")
            return False
        finally:
            if 'conn' in locals():
                conn.close()
    
    def eliminar(self, recurso_id: int) -> bool:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = "DELETE FROM Recursos WHERE id = ?"
            cursor.execute(query, (recurso_id,))
            conn.commit()
            return cursor.rowcount > 0
        except Exception as e:
            print(f"Error al eliminar recurso: {e}")
            return False
        finally:
            if 'conn' in locals():
                conn.close()
    
    def obtener_por_universidad(self, universidad_id: int) -> List[Dict[str, Any]]:
        """Nuevo método: obtener recursos filtrados por universidad"""
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT r.id, r.titulo, r.asignatura, r.descripcion, r.url,
                       r.universidad_id, r.categoria_id, r.tipo_id, r.usuario_id,
                       r.fecha_creacion,
                       uni.nombre AS universidad_nombre,
                       cat.nombre AS categoria_nombre,
                       tip.nombre AS tipo_nombre,
                       u.nombre AS autor_nombre
                FROM Recursos r
                LEFT JOIN Universidades uni ON r.universidad_id = uni.id
                LEFT JOIN Categorias cat ON r.categoria_id = cat.id
                LEFT JOIN Tipos tip ON r.tipo_id = tip.id
                LEFT JOIN Usuarios u ON r.usuario_id = u.id
                WHERE r.universidad_id = ?
                ORDER BY r.fecha_creacion DESC
            """
            cursor.execute(query, (universidad_id,))
            rows = cursor.fetchall()
            
            recursos = []
            for row in rows:
                recursos.append({
                    "id": row[0],
                    "titulo": row[1],
                    "asignatura": row[2],
                    "descripcion": row[3],
                    "url": row[4],
                    "universidad_id": row[5],
                    "categoria_id": row[6],
                    "tipo_id": row[7],
                    "usuario_id": row[8],
                    "fecha_creacion": row[9],
                    "universidad": row[10],
                    "categoria": row[11],
                    "tipo": row[12],
                    "autor": row[13]
                })
            return recursos
        except Exception as e:
            print(f"Error al obtener recursos por universidad: {e}")
            return []
        finally:
            if 'conn' in locals():
                conn.close()