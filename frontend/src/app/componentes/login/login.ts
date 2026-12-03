import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, UsuarioLogin } from '../../servicios/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = signal<string>('');
  contrasena = signal<string>('');
  cargando = signal<boolean>(false);

  private authService = inject(AuthService);
  private router = inject(Router);

  actualizarCorreo(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.correo.set(input.value);
  }

  actualizarContrasena(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.contrasena.set(input.value);
  }

  iniciarSesion(): void {
    if (!this.correo() || !this.contrasena()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos vacíos',
        text: 'Por favor completa todos los campos',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    const credenciales: UsuarioLogin = {
      correo: this.correo(),
      contrasena: this.contrasena()
    };

    this.cargando.set(true);

    this.authService.login(credenciales).subscribe({
      next: (respuesta: any) => {
        this.cargando.set(false);
        Swal.fire({
          icon: 'success',
          title: 'Bienvenido',
          text: 'Inicio de sesión exitoso',
          timer: 1500,
          showConfirmButton: false
        });
        setTimeout(() => this.router.navigate(['/inicio']), 1500);
      },
      error: (err: any) => {
        this.cargando.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.detail || 'Credenciales incorrectas',
          confirmButtonColor: '#d33'
        });
      }
    });
  }
}