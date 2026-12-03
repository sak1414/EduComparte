import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './servicios/auth';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // ==========================================
  // INYECCIÓN DE DEPENDENCIAS
  // (Semana 9: usar inject() en lugar de constructor)
  // ==========================================
  private authService = inject(AuthService);
  private router = inject(Router);

  // ==========================================
  // MÉTODO: Verificar si el usuario está logueado
  // (Usado en el template con @if)
  // ==========================================
  estaLogueado(): boolean {
    return this.authService.estaAutenticado();
  }

  // ==========================================
  // MÉTODO: Cerrar sesión
  // (Llamado desde el navbar con (click))
  // ==========================================
  cerrarSesion(): void {
    Swal.fire({
      title: '¿Cerrar sesión?',
      text: 'Se cerrará tu sesión actual',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, cerrar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.logout();
        this.router.navigate(['/explorar']);
        Swal.fire({
          title: 'Sesión cerrada',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  }
}