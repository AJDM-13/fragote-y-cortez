import { Pipe, PipeTransform } from '@angular/core';
import { etiquetaTipo } from '../../core/constants/catalogos';

@Pipe({
  name: 'etiquetaTipo',
  standalone: false,
})
export class EtiquetaTipoPipe implements PipeTransform {
  transform(valor: string): string {
    return etiquetaTipo(valor);
  }
}
