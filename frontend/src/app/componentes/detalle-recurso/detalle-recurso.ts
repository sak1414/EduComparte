// src/app/components/detalle-recurso/detalle-recurso.ts
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Recurso } from '../../interfaces/recurso';
import { RecursoService } from '../../servicios/recurso.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-detalle-recurso',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalle-recurso.html',
  styleUrl: './detalle-recurso.css'
})
export class DetalleRecursoComponent {
  // ==========================================
  // MODELO: Signal para el recurso seleccionado
  // (Semana 9: "siempre tipo Signal")
  // ==========================================
  recursoSeleccionado = signal<Recurso | null>(null);

  // ==========================================
  // INYECCIÓN DE DEPENDENCIAS
  // (Relación 1:N - un servicio para varios componentes)
  // ==========================================
  private recursoService = inject(RecursoService);
  private route = inject(ActivatedRoute);

  // ==========================================
  // CONSTRUCTOR: Se ejecuta automáticamente al cargar el componente
  // ==========================================
  constructor() {
    this.cargarDetalle();
  }

  // ==========================================
  // LÓGICA DE NEGOCIO: Cargar detalle del recurso
  // ==========================================
  cargarDetalle(): void {
    // Leer el ID desde la URL (ej: /detalle/1 → id = 1)
    const idStr = this.route.snapshot.paramMap.get('id');
    const id = Number(idStr);

    // Validar que el ID sea válido
    if (isNaN(id)) {
      Swal.fire({
        title: 'ID inválido',
        text: 'El identificador del recurso no es válido.',
        icon: 'error',
        confirmButtonColor: '#0d6efd'
      });
      return;
    }

    // Obtener todos los recursos y filtrar por ID
    // (En producción se usaría obtenerRecursoPorId(id))
    this.recursoService.obtenerRecursos().subscribe({
      next: (recursos: Recurso[]) => {
        const encontrado = recursos.find((r: Recurso) => r.id === id);
        
        if (encontrado) {
          this.recursoSeleccionado.set(encontrado);
          console.log('✅ Recurso cargado:', encontrado.titulo);
        } else {
          Swal.fire({
            title: 'Recurso no encontrado',
            text: 'El recurso que buscas no existe.',
            icon: 'error',
            confirmButtonColor: '#0d6efd'
          });
        }
      },
      error: (err: any) => {
        console.error('❌ Error al cargar recursos:', err);
        Swal.fire({
          title: 'Error de conexión',
          text: 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.',
          icon: 'error',
          confirmButtonColor: '#0d6efd'
        });
      }
    });
  }

  // ==========================================
  // ACCIONES DEL USUARIO
  // ==========================================
  
  /**
   * Simula la descarga del recurso
   * (En producción: window.open(recurso.url, '_blank'))
   */
  descargar(): void {
    const recurso = this.recursoSeleccionado();
    if (recurso) {
      Swal.fire({
        title: 'Descargando...',
        text: `Se está descargando "${recurso.titulo}"`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      // En producción: window.open(recurso.url, '_blank');
    }
  }

  /**
   * Simula guardar el recurso en favoritos
   * (En producción: llamar a un endpoint de favoritos)
   */
  guardarParaDespues(): void {
    const recurso = this.recursoSeleccionado();
    if (recurso) {
      Swal.fire({
        title: 'Guardado',
        text: `"${recurso.titulo}" se guardó en tu lista de favoritos`,
        icon: 'success',
        confirmButtonColor: '#0d6efd'
      });
    }
  }

  /**
   * Navegar de vuelta a la lista de recursos
   */
  volver(): void {
    window.history.back();
  }
}