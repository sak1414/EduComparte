import { Routes } from '@angular/router';
import { Login } from './componentes/login/login';
import { Registro } from './componentes/registro/registro';
import { Inicio } from './componentes/inicio/inicio';
import { ExplorarRecursos } from './componentes/explorar-recursos/explorar-recursos';
import { DetalleRecursoComponent } from './componentes/detalle-recurso/detalle-recurso';
import { RecursoFormularioComponent } from './componentes/recurso-formulario/recurso-formulario';
import { authGuard } from './servicios/auth-guard';

export const routes: Routes = [
  // Ruta por defecto: ir a explorar (pública)
  { path: '', redirectTo: '/explorar', pathMatch: 'full' },
  
  // Rutas PÚBLICAS (sin authGuard)
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'explorar', component: ExplorarRecursos },
  { path: 'detalle/:id', component: DetalleRecursoComponent },
  
  // Rutas PRIVADAS (con authGuard)
  { path: 'inicio', component: Inicio, canActivate: [authGuard] },
  { path: 'publicar', component: RecursoFormularioComponent, canActivate: [authGuard] },
  { path: 'editar/:id', component: RecursoFormularioComponent, canActivate: [authGuard] },
  
  // Ruta comodín: redirige a explorar
  { path: '**', redirectTo: '/explorar' }
];