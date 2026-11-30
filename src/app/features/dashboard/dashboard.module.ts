import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { ShellComponent } from './shell/shell.component';
import { ResumenComponent } from './resumen/resumen.component';
import { DeteccionesComponent } from './detecciones/detecciones.component';
import { DeteccionModalComponent } from './deteccion-modal/deteccion-modal.component';
import { GraficoComponent } from './grafico/grafico.component';

@NgModule({
  declarations: [
    ShellComponent,
    ResumenComponent,
    DeteccionesComponent,
    DeteccionModalComponent,
    GraficoComponent,
  ],
  imports: [CommonModule, ReactiveFormsModule, SharedModule, DashboardRoutingModule],
})
export class DashboardModule {}
