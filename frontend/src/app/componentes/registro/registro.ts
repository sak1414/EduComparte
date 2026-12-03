import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, UsuarioRegistro } from '../../servicios/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  // ==========================================
  // MODELO: Signals con valores iniciales
  // (Semana 9: "siempre tipo Signal, no ngModel")
  // ==========================================
  nombre = signal<string>('');
  correo = signal<string>('');
  contrasena = signal<string>('');
  universidad_id = signal<number>(1);
  rol_id = signal<number>(1);
  cargando = signal<boolean>(false);

  // ==========================================
  // CATÁLOGOS: Listas para los <select>
  // (Datos de universidades de Huancayo - Consigna)
  // ==========================================
  universidades = signal<{ id: number; nombre: string }[]>([
    { id: 1, nombre: 'UNCP' },
    { id: 2, nombre: 'UPLA' },
    { id: 3, nombre: 'Universidad Continental' },
    { id: 4, nombre: 'UNJFSC' },
    { id: 5, nombre: 'UCV' }
  ]);

  roles = signal<{ id: number; nombre: string }[]>([
    { id: 1, nombre: 'estudiante' },
    { id: 2, nombre: 'docente' },
    { id: 3, nombre: 'administrador' }
  ]);

  // ==========================================
  // INYECCIÓN DE DEPENDENCIAS
  // ==========================================
  private authService = inject(AuthService);
  private router = inject(Router);

  // ==========================================
  // MÉTODOS: Actualización de Signals
  // (Semana 9: usar (input) en lugar de ngModel)
  // ==========================================
  actualizarNombre(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.nombre.set(input.value);
  }

  actualizarCorreo(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.correo.set(input.value);
  }

  actualizarContrasena(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.contrasena.set(input.value);
  }

  actualizarUniversidad(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.universidad_id.set(Number(select.value));
  }

  actualizarRol(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.rol_id.set(Number(select.value));
  }

  // ==========================================
  // MÉTODO: Limpiar formulario después del registro
  // ==========================================
  limpiarFormulario(): void {
    this.nombre.set('');
    this.correo.set('');
    this.contrasena.set('');
    this.universidad_id.set(1);
    this.rol_id.set(1);
  }

  // ==========================================
  // LÓGICA DE NEGOCIO: Registro de usuario
  // ==========================================
  registrarUsuario(): void {
    console.log('🔍 [PASO 1] Método registrarUsuario ejecutado');
    
    // Validación de campos obligatorios
    if (!this.nombre() || !this.correo() || !this.contrasena()) {
      console.log('❌ [PASO 2] Campos vacíos detectados');
      Swal.fire({
        icon: 'warning',
        title: 'Campos vacíos',
        text: 'Por favor completa todos los campos',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Validación de contraseña segura (mínimo 8 caracteres)
    if (this.contrasena().length < 8) {
      console.log('❌ [PASO 2] Contraseña débil');
      Swal.fire({
        icon: 'warning',
        title: 'Contraseña débil',
        text: 'La contraseña debe tener al menos 8 caracteres',
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    // Preparar el objeto usuario (envía IDs, no texto)
    const usuario: UsuarioRegistro = {
      nombre: this.nombre(),
      correo: this.correo(),
      contrasena: this.contrasena(),
      universidad_id: this.universidad_id(),
      rol_id: this.rol_id()
    };

    console.log('📤 [PASO 3] Enviando al backend:', usuario);
    this.cargando.set(true);

    // Llamada al backend (FastAPI)
    this.authService.registrar(usuario).subscribe({
      next: (respuesta: any) => {
        console.log('✅ [PASO 4] Respuesta exitosa del backend:', respuesta);
        this.cargando.set(false);
        
        // Limpiar el formulario
        this.limpiarFormulario();
        
        // Mostrar alerta de éxito
        Swal.fire({
          icon: 'success',
          title: '¡Registro exitoso!',
          text: 'Tu cuenta ha sido creada correctamente. Ya puedes iniciar sesión.',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Ir al Login'
        }).then((result) => {
          // Solo navegar después de que el usuario cierre la alerta
          if (result.isConfirmed) {
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err: any) => {
        console.log('❌ [PASO 4] Error del backend:', err);
        this.cargando.set(false);
        
        // Mostrar alerta de error
        Swal.fire({
          icon: 'error',
          title: 'Error al registrar',
          text: err.error?.detail || 'No se pudo registrar el usuario',
          confirmButtonColor: '#d33',
          confirmButtonText: 'Entendido'
        });
      }
    });
  }
}