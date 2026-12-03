export interface Recurso {
  id?: number;
  titulo: string;
  asignatura: string;
  descripcion: string;
  url: string;
  universidad_id: number;
  categoria_id: number;
  tipo_id: number;
  usuario_id: number;
  fecha_creacion?: string;
  // Campos adicionales que devuelve el backend con JOINs
  universidad?: string;
  categoria?: string;
  tipo?: string;
  autor?: string;
}