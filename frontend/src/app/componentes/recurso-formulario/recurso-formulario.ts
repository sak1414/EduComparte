import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecursoService, RecursoCrear } from '../../servicios/recurso.service';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-recurso-formulario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './recurso-formulario.html',
  styleUrl: './recurso-formulario.css'
})
export class RecursoFormularioComponent {
  private recursoService = inject(RecursoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  recursoId: number | null = null;
  esEdicion = false;

  formularioRecurso = new FormGroup({
    titulo: new FormControl('', [Validators.required, Validators.minLength(5)]),
    asignatura: new FormControl('', [Validators.required]),
    descripcion: new FormControl('', [Validators.required, Validators.minLength(10)]),
    url: new FormControl('', [Validators.required]),
    universidad_id: new FormControl(1, [Validators.required]),
    categoria_id: new FormControl(1, [Validators.required]),
    tipo_id: new FormControl(1, [Validators.required])
  });

  constructor() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.recursoId = Number(params['id']);
        this.esEdicion = true;
        this.cargarDatosParaEditar();
      }
    });
  }

  cargarDatosParaEditar(): void {
    if (this.recursoId) {
      this.recursoService.obtenerRecursoPorId(this.recursoId).subscribe({
        next: (recurso: any) => {
          this.formularioRecurso.patchValue({
            titulo: recurso.titulo,
            asignatura: recurso.asignatura,
            descripcion: recurso.descripcion,
            url: recurso.url,
            universidad_id: recurso.universidad_id,
            categoria_id: recurso.categoria_id,
            tipo_id: recurso.tipo_id
          });
        },
        error: (error: any) => console.error('Error al cargar recurso:', error)
      });
    }
  }

  async onSubmit(): Promise<void> {
    if (this.formularioRecurso.invalid) {
      this.formularioRecurso.markAllAsTouched();
      Swal.fire({
        title: 'Campos incompletos',
        text: 'Revisa los campos marcados en rojo.',
        icon: 'warning',
        confirmButtonColor: '#0d6efd'
      });
      return;
    }

    const usuarioId = parseInt(localStorage.getItem('usuario_id') || '1', 10);

    const datos: RecursoCrear = {
      titulo: this.formularioRecurso.value.titulo || '',
      asignatura: this.formularioRecurso.value.asignatura || '',
      descripcion: this.formularioRecurso.value.descripcion || '',
      url: this.formularioRecurso.value.url || '',
      universidad_id: Number(this.formularioRecurso.value.universidad_id),
      categoria_id: Number(this.formularioRecurso.value.categoria_id),
      tipo_id: Number(this.formularioRecurso.value.tipo_id),
      usuario_id: usuarioId
    };

    try {
      if (this.esEdicion && this.recursoId) {
        await firstValueFrom(this.recursoService.actualizarRecurso(this.recursoId, datos));
        Swal.fire({
          title: '¡Actualizado!',
          text: 'El recurso se modificó correctamente.',
          icon: 'success',
          confirmButtonColor: '#0d6efd'
        });
      } else {
        await firstValueFrom(this.recursoService.guardarRecurso(datos));
        Swal.fire({
          title: '¡Publicado!',
          text: 'Tu aporte ayudará a muchos estudiantes.',
          icon: 'success',
          confirmButtonColor: '#0d6efd'
        });
      }
      this.router.navigate(['/explorar']);
    } catch (error) {
      console.error('Error al guardar:', error);
      Swal.fire({
        title: 'Error',
        text: 'No se pudo guardar el recurso. Verifica el Backend.',
        icon: 'error'
      });
    }
  }

  limpiar(): void {
    this.formularioRecurso.reset();
    this.router.navigate(['/home']);
  }
}