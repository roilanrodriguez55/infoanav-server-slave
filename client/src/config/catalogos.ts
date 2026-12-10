export interface CatalogoDef {
  tabla: string
  pk: string
  etiqueta: string
  // Qué valores guarda y en qué campo o pantalla se elige
  descripcion: string
}

export const CATALOGOS: CatalogoDef[] = [
  { tabla: 'caracteristicas', pk: 'id_caracteristica', etiqueta: 'Características de luz', descripcion: 'Característica luminosa de la señal, por ejemplo "FI R 4s" (ritmo, color y período). Se elige en el campo Característica de la pestaña Lumínica del formulario de señal.' },
  { tabla: 'categorias', pk: 'id_categoria', etiqueta: 'Categorías de señal', descripcion: 'Categoría de la señal (1A, 2A, 3B, ...). Se elige en el campo Categoría del formulario de señal.' },
  { tabla: 'categorias_sensor', pk: 'id_categoria_sensor', etiqueta: 'Categorías de sensor', descripcion: 'Tipo de magnitud que mide un sensor del módulo de Monitoreo (por ejemplo viento, corriente o temperatura). Se elige en el campo Categoría del formulario de sensor.' },
  { tabla: 'colores', pk: 'id_color', etiqueta: 'Colores de estructura', descripcion: 'Color de la estructura de la señal (blanca y roja, amarilla, verde, ...). Se elige en el campo Color de la pestaña Geográfica del formulario de señal. La luz tiene su propio catálogo.' },
  { tabla: 'colores_luz', pk: 'id_colorluz', etiqueta: 'Colores de luz', descripcion: 'Color de la luz que emite la señal (blanca, verde, roja). Se elige en el campo Color de Luz de la pestaña Lumínica del formulario de señal.' },
  { tabla: 'complejidades', pk: 'id_complejidad', etiqueta: 'Complejidades de señal', descripcion: 'Grado de complejidad de la señal (A, B, C). Se elige en el campo Complejidad del formulario de señal.' },
  { tabla: 'editoriales', pk: 'id_editorial', etiqueta: 'Editoriales (documentación)', descripcion: 'Editorial de un libro del módulo de Documentación. Se elige en el campo Editorial del formulario de libro.' },
  { tabla: 'empresas', pk: 'id_empresa', etiqueta: 'Empresas del grupo', descripcion: 'Empresas de GEOCUBA que usan el sistema. Se asignan a señales, buques, equipos, plantas, personal y usuarios del sistema.' },
  { tabla: 'energias', pk: 'id_energia', etiqueta: 'Energías de la señal', descripcion: 'Fuente de energía que alimenta la señal (motor diésel, fotovoltaica). Se elige en el campo Energía del formulario de señal.' },
  { tabla: 'estaciones', pk: 'id_estacion', etiqueta: 'Estaciones', descripcion: 'Estación a la que pertenece una señal o un RACON. Se elige en el campo Estación del formulario de señal y en la pestaña Radioeléctrica.' },
  { tabla: 'estados_senal', pk: 'id_estado_senal', etiqueta: 'Estado de la señal en el mantenimiento', descripcion: 'Estado en que queda la señal durante un mantenimiento (en servicio, en mantenimiento, en reparación, en reserva). Se elige en el campo Estado de la Señal del formulario de mantenimiento.' },
  { tabla: 'estados', pk: 'id_estado', etiqueta: 'Estado técnico de la señal', descripcion: 'Estado técnico u operativo de la señal (bueno, operativa, fuera de servicio, ...). Se elige en el campo Estado de la señal del formulario de señal y alimenta el Dashboard.' },
  { tabla: 'formas', pk: 'id_forma', etiqueta: 'Formas de estructura', descripcion: 'Forma de la estructura de la señal (torre, cónica, spar, castillete, ...). Se elige en el campo Forma de la pestaña Geográfica del formulario de señal.' },
  { tabla: 'idiomas', pk: 'id_idioma', etiqueta: 'Idiomas (documentación)', descripcion: 'Idioma de un libro del módulo de Documentación. Se elige en el campo Idioma del formulario de libro.' },
  { tabla: 'marcas_tope', pk: 'id_marca_tope', etiqueta: 'Marcas de tope', descripcion: 'Marca que lleva la señal en su parte superior (esfera, cilíndrica, cónica, dos esferas). Se elige en el campo Marca de tope del formulario de señal.' },
  { tabla: 'mares', pk: 'id_mar', etiqueta: 'Tipos de mar', descripcion: 'Tipo de mar donde está la señal (abierto, semiabierto, cerrado). Se elige en el campo Mar de la pestaña Geográfica del formulario de señal.' },
  { tabla: 'materiales', pk: 'id_material', etiqueta: 'Materiales de estructura', descripcion: 'Material de la estructura de la señal (sillería, plástico, metal). Se elige en el campo Material del formulario de señal.' },
  { tabla: 'misiones_buque', pk: 'id_mision_buque', etiqueta: 'Misiones de buque', descripcion: 'Misión que cumple un buque de la flota (ayuda a la navegación, trabajos hidrográficos u oceanográficos, otras tareas).' },
  { tabla: 'modelos_senal', pk: 'id_modelo', etiqueta: 'Modelos de señal', descripcion: 'Modelo de la señal (torre, BS-41, AGA, ...). Se elige en el campo Modelo del formulario de señal. Los modelos de equipos se administran en Equipamiento, pestaña Modelos.' },
  { tabla: 'origenes_falla', pk: 'id_origen_falla', etiqueta: 'Orígenes de falla', descripcion: 'Causa de origen de una falla (sistema, vandalismo, colisión, huracán, ...). Se elige en el campo Origen de Falla del formulario de falla.' },
  { tabla: 'paises', pk: 'id_pais', etiqueta: 'Países (documentación)', descripcion: 'País de edición de un libro del módulo de Documentación. Se elige en el campo País del formulario de libro.' },
  { tabla: 'temas', pk: 'id_tema', etiqueta: 'Temas de documentación', descripcion: 'Tema de un libro del módulo de Documentación (paneles solares, bombillos, baterías, ...). Se elige en el campo Tema del formulario de libro.' },
  { tabla: 'tipos_alistamiento', pk: 'id_tipo_alistamiento', etiqueta: 'Tipos de alistamiento de buque', descripcion: 'Clasificación del alistamiento mensual de un buque (Listo "A(L)", "V", "R", ...). Se elige en el campo Tipo de alistamiento al registrar un mes en Flota.' },
  { tabla: 'tipos_documento', pk: 'id_tipo_documento', etiqueta: 'Tipos de documento', descripcion: 'Género de un libro del módulo de Documentación (ingeniería, operaciones, radionavegación, ...). Se elige en el campo Tipo de documento del formulario de libro.' },
  { tabla: 'tipos_equipamiento', pk: 'id_tipo_equipamiento', etiqueta: 'Tipos de equipamiento', descripcion: 'Tipo de equipo que lleva una señal (destellador, panel solar, batería, bombillo, linterna, ...). Define las pestañas del Inventario de Equipamiento y se usa en los modelos de equipo y en el campo Tipo de Equipamiento del formulario de señal.' },
  { tabla: 'tipos_falla', pk: 'id_tipo_falla', etiqueta: 'Tipos de falla', descripcion: 'Tipo de falla de una señal (apagada, dañada, destruida, ...). Se elige en el campo Tipo de Falla del formulario de falla.' },
  { tabla: 'tipos_mantenimiento', pk: 'id_tipo_mant', etiqueta: 'Tipos de mantenimiento', descripcion: 'Tipo de mantenimiento (SUS, RL, MO, SP, LMF, REC, REP, MT). Se elige en el campo Tipo de Mantenimiento del formulario de mantenimiento y en el Plan de mantenimiento.' },
  { tabla: 'tipos_senal', pk: 'id_tipo', etiqueta: 'Tipos de señal', descripcion: 'Tipo de ayuda a la navegación (por ejemplo boya). Se elige en el campo Tipo de Señal del formulario de señal; el tipo Boya activa las pestañas Fondeo y LMF.' },
  { tabla: 'ubicaciones_medio', pk: 'id_ubicacion_medio', etiqueta: 'Ubicaciones de equipos', descripcion: 'Dónde está un equipo (en servicio, en el taller, enviado a reparar, baja del medio, ...). Se elige en el campo Ubicación del inventario de equipos.' },
  { tabla: 'unidades_medida', pk: 'id_unidad_medida', etiqueta: 'Unidades de medida', descripcion: 'Unidad en la que se expresan las mediciones de un sensor (por ejemplo m/s, A o °C). Se elige en el campo Unidad del formulario de sensor.' },
  { tabla: 'usuarios_navegacion', pk:'id_usuario_navegacion', etiqueta: 'Usuarios de navegación', descripcion: 'Quién se sirve de la señal para navegar. Se elige en el campo Usuario del formulario de señal. No son los usuarios del sistema (esos se administran en Usuarios).' },
  { tabla: 'zonas', pk: 'id_zona', etiqueta: 'Zonas de navegación', descripcion: 'Zona de navegación donde está la señal. Se elige en el campo Zona del formulario de señal.' },
]
