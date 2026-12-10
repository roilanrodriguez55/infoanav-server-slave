import { DatePickerField } from '@/components/common/DatePickerField';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TipoDato } from '@/services/api/flotaApi';
import { CAMPO_ERROR, CAMPO_PENDIENTE, cn, esVacio } from '@/lib/utils';

interface CampoFlotaProps {
  id: string;
  etiqueta: string;
  valor: string;
  tipo?: TipoDato;
  error?: string;
  onCambiar: (valor: string) => void;
}

const TIPO_ENTRADA: Partial<Record<TipoDato, string>> = {
  entero: 'number',
  decimal: 'number',
};

// Campo de texto, numero o fecha. Los vacios se marcan en naranja tras un intento de envio.
export function CampoFlota({ id, etiqueta, valor, tipo = 'texto', error, onCambiar }: CampoFlotaProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {etiqueta}
      </Label>
      {tipo === 'fecha' ? (
        <DatePickerField
          id={id}
          value={valor}
          onChange={onCambiar}
          className="w-full"
          inputClassName={cn(
            'dark:border-gray-600 dark:bg-gray-800 dark:text-white',
            esVacio(valor) && CAMPO_PENDIENTE,
            error && CAMPO_ERROR
          )}
        />
      ) : (
        <Input
          id={id}
          type={TIPO_ENTRADA[tipo] ?? 'text'}
          step={tipo === 'entero' ? 1 : tipo === 'decimal' ? 'any' : undefined}
          value={valor}
          onChange={(evento) => onCambiar(evento.target.value)}
          aria-invalid={error !== undefined}
          className={cn(
            'dark:border-gray-600 dark:bg-gray-800 dark:text-white',
            esVacio(valor) && CAMPO_PENDIENTE,
            error && CAMPO_ERROR
          )}
        />
      )}
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
