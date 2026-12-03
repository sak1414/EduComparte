import pyodbc
from typing import Optional, List, Dict, Any
import os
from dotenv import load_dotenv

load_dotenv()

class UsuarioRepositorio:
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
    
    def buscar_por_correo(self, correo: str) -> Optional[Dict[str, Any]]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT u.id, u.nombre, u.correo, u.contrasena, 
                       u.universidad_id, u.rol_id, u.fecha_registro,
                       uni.nombre AS universidad_nombre,
                       r.nombre AS rol_nombre
                FROM Usuarios u
                LEFT JOIN Universidades uni ON u.universidad_id = uni.id
                LEFT JOIN Roles r ON u.rol_id = r.id
                WHERE u.correo = ?
            """
            cursor.execute(query, (correo,))
            row = cursor.fetchone()
            
            if row:
                return {
                    "id": row[0],
                    "nombre": row[1],
                    "correo": row[2],
                    "contrasena": row[3],
                    "universidad_id": row[4],
                    "rol_id": row[5],
                    "fecha_registro": row[6],
                    "universidad_nombre": row[7],
                    "rol_nombre": row[8]
                }
            return None
        except Exception as e:
            print(f"Error al buscar usuario: {e}")
            return None
        finally:
            if 'conn' in locals():
                conn.close()
    
    def crear_usuario(self, nombre: str, correo: str, contrasena: str, 
                      universidad_id: int, rol_id: int) -> Optional[int]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            
            # Usamos OUTPUT INSERTED.id para obtener el ID en la misma consulta
            query = """
                INSERT INTO Usuarios (nombre, correo, contrasena, universidad_id, rol_id)
                OUTPUT INSERTED.id
                VALUES (?, ?, ?, ?, ?)
            """
            cursor.execute(query, (nombre, correo, contrasena, universidad_id, rol_id))
            nuevo_id = cursor.fetchone()[0]
            conn.commit()
            return nuevo_id
        except Exception as e:
            print(f"Error al crear usuario: {e}")
            return None
        finally:
            if 'conn' in locals():
                conn.close()
    
    def obtener_todos(self) -> List[Dict[str, Any]]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT u.id, u.nombre, u.correo, u.universidad_id, u.rol_id,
                       uni.nombre AS universidad_nombre,
                       r.nombre AS rol_nombre
                FROM Usuarios u
                LEFT JOIN Universidades uni ON u.universidad_id = uni.id
                LEFT JOIN Roles r ON u.rol_id = r.id
                ORDER BY u.id
            """
            cursor.execute(query)
            rows = cursor.fetchall()
            
            usuarios = []
            for row in rows:
                usuarios.append({
                    "id": row[0],
                    "nombre": row[1],
                    "correo": row[2],
                    "universidad_id": row[3],
                    "rol_id": row[4],
                    "universidad_nombre": row[5],
                    "rol_nombre": row[6]
                })
            return usuarios
        except Exception as e:
            print(f"Error al obtener usuarios: {e}")
            return []
        finally:
            if 'conn' in locals():
                conn.close()
    
    def obtener_por_id(self, usuario_id: int) -> Optional[Dict[str, Any]]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            query = """
                SELECT u.id, u.nombre, u.correo, u.universidad_id, u.rol_id,
                       uni.nombre AS universidad_nombre,
                       r.nombre AS rol_nombre
                FROM Usuarios u
                LEFT JOIN Universidades uni ON u.universidad_id = uni.id
                LEFT JOIN Roles r ON u.rol_id = r.id
                WHERE u.id = ?
            """
            cursor.execute(query, (usuario_id,))
            row = cursor.fetchone()
            
            if row:
                return {
                    "id": row[0],
                    "nombre": row[1],
                    "correo": row[2],
                    "universidad_id": row[3],
                    "rol_id": row[4],
                    "universidad_nombre": row[5],
                    "rol_nombre": row[6]
                }
            return None
        except Exception as e:
            print(f"Error al obtener usuario por ID: {e}")
            return None
        finally:
            if 'conn' in locals():
                conn.close()