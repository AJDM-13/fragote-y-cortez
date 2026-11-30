import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ShellComponent } from './shell/shell.component';
import { ResumenComponent } from './resumen/resumen.component';
import { DeteccionesComponent } from './detecciones/detecciones.component';

const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', component: ResumenComponent, data: { titulo: 'Panel de control' } },
      {
        path: 'detecciones',
        component: DeteccionesComponent,
        data: { titulo: 'Detecciones' },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRoutingModule {}
