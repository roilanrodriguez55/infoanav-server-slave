import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, FileText } from 'lucide-react';
import { INFORMES } from '@/informes/catalogo';
import type { Pantalla } from '@/informes/pantallas';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface MenuInformesProps {
  pantalla: Pantalla;
  params: Record<string, string | undefined>;
}

export const MenuInformes = ({ pantalla, params }: MenuInformesProps) => {
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const informes = INFORMES.filter((informe) => informe.pantalla === pantalla);

  const abrir = (codigo: string) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([clave, valor]) => {
      if (valor) query.set(clave, valor);
    });
    const qs = query.toString();
    setAbierto(false);
    void navigate(`/informes/${codigo}${qs ? `?${qs}` : ''}`);
  };

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <Button variant="neutral" className="w-full sm:w-auto" aria-haspopup="listbox" aria-expanded={abierto}>
          <FileText className="h-4 w-4 mr-2" />
          Informes
          <ChevronDown className="h-4 w-4 ml-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <Command>
          <CommandInput placeholder="Buscar informe..." />
          {/* Altura acotada: con muchos informes la lista hace scroll y el buscador queda fijo. */}
          <CommandList className="max-h-72 overflow-y-auto">
            <CommandEmpty>Sin resultados</CommandEmpty>
            <CommandGroup>
              {informes.map((informe) => (
                <CommandItem key={informe.codigo} value={informe.titulo} onSelect={() => abrir(informe.codigo)}>
                  {informe.titulo}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
