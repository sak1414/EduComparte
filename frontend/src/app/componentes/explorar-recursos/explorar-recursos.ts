// src/app/componentes/explorar-recursos/explorar-recursos.ts
// ============================================================
// COMPONENTE: Explorar Recursos
// Descripción: Muestra la lista de recursos educativos con
//              filtros por área académica, universidad y búsqueda.
// Cumple: CRUD (Read), Diseño Responsive, Seguridad,
//         Documentación técnica (Consigna 3.3)
// Metodología: Formularios Signal (Semana 9)
// ============================================================

import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Recurso } from '../../interfaces/recurso';
import { RecursoService } from '../../servicios/recurso.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-explorar-recursos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './explorar-recursos.html',
  styleUrl: './explorar-recursos.css'
})
export class ExplorarRecursos {

  // ============================================================
  // MODELO: Signals (Semana 9: "siempre tipo Signal, no ngModel")
  // ============================================================

  /** Lista completa de recursos cargados desde el Backend */
  listaRecursos = signal<Recurso[]>([]);

  /** IDs de categorías seleccionadas (filtro múltiple con checkboxes) */
  categoriasSeleccionadas = signal<number[]>([]);

  /** ID de universidad seleccionada (filtro único, null = todas) */
  universidadSeleccionada = signal<number | null>(null);

  /** Texto de búsqueda ingresado por el usuario */
  textoBusqueda = signal<string>('');

  /** Indicador de carga */
  cargando = signal<boolean>(false);

  // ============================================================
  // CATÁLOGOS: Datos que coinciden EXACTAMENTE con la BD normalizada
  // (Universidades de Huancayo - Consigna 3.1)
  // ============================================================
  universidades = signal<{ id: number; nombre: string; corto: string }[]>([
    { id: 1, nombre: 'UNCP', corto: 'UNCP' },
    { id: 2, nombre: 'UPLA', corto: 'UPLA' },
    { id: 3, nombre: 'Universidad Continental', corto: 'Continental' },
    { id: 4, nombre: 'UNJFSC', corto: 'UNJFSC' },
    { id: 5, nombre: 'UCV', corto: 'UCV' }
  ]);

  // Áreas académicas REALES de la tabla Categorias
  categorias = signal<{ id: number; nombre: string }[]>([
    { id: 1, nombre: 'Ciencias Exactas' },
    { id: 2, nombre: 'Ingeniería' },
    { id: 3, nombre: 'Letras' },
    { id: 4, nombre: 'Medicina' },
    { id: 5, nombre: 'Derecho' }
  ]);

  // ============================================================
  // COMPUTED: Contadores dinámicos por categoría
  // (Reemplazan los números hardcodeados "450", "380", etc.)
  // ============================================================
  contarPorCategoria = computed(() => {
    const contador: Record<number, number> = {};
    for (const r of this.listaRecursos()) {
      contador[r.categoria_id] = (contador[r.categoria_id] || 0) + 1;
    }
    return contador;
  });

  // ============================================================
  // COMPUTED: Filtrado reactivo (se recalcula solo cuando
  // cambian listaRecursos, categoriasSeleccionadas,
  // universidadSeleccionada o textoBusqueda)
  // ============================================================
  recursosFiltrados = computed(() => {
    let recursos = this.listaRecursos();

    // Filtro 1: Áreas académicas (múltiple)
    const categorias = this.categoriasSeleccionadas();
    if (categorias.length > 0) {
      recursos = recursos.filter(r => categorias.includes(r.categoria_id));
    }

    // Filtro 2: Universidad (único)
    const uniId = this.universidadSeleccionada();
    if (uniId !== null) {
      recursos = recursos.filter(r => r.universidad_id === uniId);
    }

    // Filtro 3: Búsqueda por texto (título, asignatura o descripción)
    const busqueda = this.textoBusqueda().toLowerCase().trim();
    if (busqueda) {
      recursos = recursos.filter(r =>
        r.titulo.toLowerCase().includes(busqueda) ||
        r.asignatura.toLowerCase().includes(busqueda) ||
        r.descripcion.toLowerCase().includes(busqueda)
      );
    }

    return recursos;
  });

  /** ¿Hay algún filtro activo? (para mostrar botón "Limpiar") */
  hayFiltros = computed(() => {
    return this.categoriasSeleccionadas().length > 0 ||
           this.universidadSeleccionada() !== null ||
           this.textoBusqueda().trim() !== '';
  });

  // ============================================================
  // INYECCIÓN DE DEPENDENCIAS (Relación 1:N)
  // ============================================================
  private recursoService = inject(RecursoService);
  private router = inject(Router);

  // ============================================================
  // CONSTRUCTOR: Se ejecuta automáticamente al cargar
  // ============================================================
  constructor() {
    this.cargarRecursos();
  }

  // ============================================================
  // MÉTODOS CRUD
  // ============================================================

  /**
   * READ: Carga todos los recursos desde el Backend
   * Endpoint: GET /api/recursos
   */
  cargarRecursos(): void {
    this.cargando.set(true);

    this.recursoService.obtenerRecursos().subscribe({
      next: (recursos: Recurso[]) => {
        this.listaRecursos.set(recursos);
        this.cargando.set(false);
        console.log('✅ Recursos cargados:', recursos.length);
      },
      error: (error: any) => {
        this.cargando.set(false);
        console.error('❌ Error al cargar recursos:', error);
        Swal.fire({
          title: 'Error de conexión',
          text: 'No se pudo conectar con el Backend. Verifica que esté corriendo.',
          icon: 'error',
          confirmButtonColor: '#0d6efd'
        });
      }
    });
  }

  /**
   * UPDATE: Navega al formulario de edición
   */
  editarRecurso(id: number): void {
    this.router.navigate(['/editar', id]);
  }

  /**
   * DELETE: Elimina recurso con confirmación (Seguridad Consigna 3.3)
   */
  eliminarRecurso(id: number): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "No podrás revertir esta acción",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.recursoService.eliminarRecurso(id).subscribe({
          next: () => {
            this.cargarRecursos();
            Swal.fire({
              title: 'Eliminado',
              text: 'El recurso ha sido eliminado correctamente.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (error: any) => {
            console.error('❌ Error al eliminar:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo eliminar el recurso.',
              icon: 'error',
              confirmButtonColor: '#d33'
            });
          }
        });
      }
    });
  }

  // ============================================================
  // MÉTODOS DE FILTRADO (Tarea 2 - Observación del docente)
  // ============================================================

  /**
   * Toggle de categoría (checkbox múltiple)
   */
  toggleCategoria(categoriaId: number): void {
    const actuales = this.categoriasSeleccionadas();
    if (actuales.includes(categoriaId)) {
      this.categoriasSeleccionadas.set(actuales.filter(id => id !== categoriaId));
    } else {
      this.categoriasSeleccionadas.set([...actuales, categoriaId]);
    }
    console.log('🔍 Categorías activas:', this.categoriasSeleccionadas());
  }

  /**
   * ¿Está seleccionada una categoría? (para marcar el checkbox)
   */
  estaCategoriaSeleccionada(categoriaId: number): boolean {
    return this.categoriasSeleccionadas().includes(categoriaId);
  }

  /**
   * Seleccionar universidad (botón único)
   */
  seleccionarUniversidad(universidadId: number): void {
    // Si ya está seleccionada, se deselecciona (toggle)
    if (this.universidadSeleccionada() === universidadId) {
      this.universidadSeleccionada.set(null);
    } else {
      this.universidadSeleccionada.set(universidadId);
    }
    console.log('🔍 Universidad activa:', this.universidadSeleccionada());
  }

  /**
   * ¿Está seleccionada esta universidad? (para estilo del botón)
   */
  estaUniversidadSeleccionada(universidadId: number): boolean {
    return this.universidadSeleccionada() === universidadId;
  }

  /**
   * Actualizar búsqueda de texto
   */
  actualizarBusqueda(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.textoBusqueda.set(input.value);
  }

  /**
   * Limpiar todos los filtros
   */
  limpiarFiltros(): void {
    this.categoriasSeleccionadas.set([]);
    this.universidadSeleccionada.set(null);
    this.textoBusqueda.set('');
  }

  // ============================================================
  // MÉTODOS AUXILIARES
  // ============================================================

  /**
   * Formatea fecha para mostrar en la vista
   */
  formatearFecha(fecha: string | undefined): string {
    if (!fecha) return 'Sin fecha';
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }
}