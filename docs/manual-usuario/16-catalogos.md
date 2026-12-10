# 16. Catalogos

## Para que sirve

Los catalogos son las listas de valores que aparecen en los desplegables de los formularios: tipos de senal, zonas, estados, empresas, estaciones, tipos de falla, tipos de mantenimiento, temas de documentacion y otros. Este modulo permite agregar, renombrar y dar de baja esos valores.

Solo el administrador ve este modulo. Los demas roles usan los valores que cargo el administrador (ver el archivo 03).

## Como llegar

- Menu lateral: **Catalogos**, en el grupo Administracion. Solo lo ve el administrador.
- Ruta: `/catalogos`. Si un usuario sin ese rol intenta abrirla, la aplicacion lo lleva al Dashboard.

## Que ve en pantalla

- Titulo con el texto "Administra los valores de las listas desplegables del sistema."
- Una lista de catalogos disponibles (con el aria "Catalogos disponibles"). Pulse uno para ver sus valores. Hay 30 catalogos.
- Para el catalogo elegido: su nombre como titulo y, debajo, una descripcion de que valores guarda y en que campo o pantalla se eligen.
- Un campo **Nuevo registro** con el boton **Anadir**, un buscador "Buscar en este catalogo" y la lista de valores.

## Catalogos disponibles

Son 30 catalogos. Los nombres que aparecen en la pantalla son:

| Catalogo | Que guarda y donde se elige |
|---|---|
| Caracteristicas de luz | Caracteristica luminosa de la senal. Campo Caracteristica, pestana Luminica del formulario de senal. |
| Categorias de senal | Categoria de la senal (1A, 2A, ...). Campo Categoria del formulario de senal. |
| Colores de estructura | Color de la estructura. Campo Color, pestana Geografica. |
| Colores de luz | Color de la luz emitida. Campo Color de Luz, pestana Luminica. |
| Complejidades de senal | Grado de complejidad (A, B, C). Campo Complejidad. |
| Editoriales (documentacion) | Editorial de un libro. Campo Editorial del formulario de libro. |
| Empresas del grupo | Empresas de GEOCUBA. Se asignan a senales, buques, equipos, plantas, personal y usuarios del sistema. |
| Energias de la senal | Fuente de energia (motor diesel, fotovoltaica). Campo Energia. |
| Estaciones | Estacion de una senal o de un RACON. Campo Estacion. |
| Estado de la senal en el mantenimiento | Estado en que queda la senal durante un mantenimiento. Campo Estado de la Senal del formulario de mantenimiento. |
| Estado tecnico de la senal | Estado tecnico u operativo de la senal. Campo Estado de la senal del formulario de senal; alimenta el Dashboard. |
| Formas de estructura | Forma de la estructura. Campo Forma, pestana Geografica. |
| Idiomas (documentacion) | Idioma de un libro. Campo Idioma del formulario de libro. |
| Marcas de tope | Marca en la parte superior de la senal. Campo Marca de tope. |
| Tipos de mar | Mar donde esta la senal (abierto, semiabierto, cerrado). Campo Mar, pestana Geografica. |
| Materiales de estructura | Material de la estructura. Campo Material. |
| Misiones de buque | Mision que cumple un buque de la flota. |
| Modelos de senal | Modelo de la senal. Campo Modelo. Los modelos de equipos se administran en Equipamiento. |
| Origenes de falla | Causa de origen de una falla. Campo Origen de Falla del formulario de falla. |
| Paises (documentacion) | Pais de edicion de un libro. Campo Pais del formulario de libro. |
| Temas de documentacion | Tema de un libro. Campo Tema del formulario de libro. |
| Tipos de alistamiento de buque | Clasificacion del alistamiento mensual de un buque. Campo Tipo de alistamiento en Flota. |
| Tipos de documento | Genero de un libro. Campo Tipo de documento del formulario de libro. |
| Tipos de equipamiento | Tipo de equipo (destellador, panel solar, bateria, ...). Define las pestanas del Inventario y se usa en modelos de equipo. |
| Tipos de falla | Tipo de falla. Campo Tipo de Falla del formulario de falla. |
| Tipos de mantenimiento | Tipo de mantenimiento (SUS, RL, MO, ...). Campo Tipo de Mantenimiento y Plan de mantenimiento. |
| Tipos de senal | Tipo de ayuda a la navegacion. Campo Tipo de Senal; el tipo Boya activa las pestanas Fondeo y LMF. |
| Ubicaciones de equipos | Donde esta un equipo (en servicio, en el taller, ...). Campo Ubicacion del inventario de equipos. |
| Usuarios de navegacion | Quien se sirve de la senal para navegar. Campo Usuario del formulario de senal. No son los usuarios del sistema. |
| Zonas de navegacion | Zona de navegacion de la senal. Campo Zona del formulario de senal. |

## Agregar un valor

1. Elija el catalogo.
2. En **Nuevo registro**, escriba el nombre. El texto de ayuda dice "Nombre de" seguido del nombre del catalogo.
3. Pulse **Anadir**. El boton esta desactivado mientras el campo este vacio o se este guardando.
4. El valor aparece en la lista y ya puede elegirse en los formularios.

Los formularios no crean valores nuevos, salvo los de Documentacion que se indican en el archivo 13. Por eso, cada valor nuevo debe agregarse aqui antes de usarlo.

## Renombrar un valor

1. En la fila del valor, pulse el boton de editar (su nombre accesible es "Editar" seguido del nombre del valor).
2. Cambie el texto en el campo "Nuevo nombre para ...".
3. Pulse el boton **Guardar cambios** para confirmar, o **Cancelar edicion** para salir sin cambios.

Si deja el nombre vacio, aparece el aviso "El nombre no puede estar vacio".

## Dar de baja un valor

1. En la fila del valor, pulse el boton de eliminar (su nombre accesible es "Eliminar" seguido del nombre del valor).
2. En la ventana **Eliminar registro?**, lea el texto: se dara de baja el valor, y si esta en uso el sistema lo impedira.
3. Pulse **Eliminar** para confirmar, o cancele.

Un valor dado de baja deja de aparecer en la lista y en los desplegables. La ventana indica que, si el valor esta en uso, el sistema no permitira la baja. El texto exacto del aviso en ese caso depende del servidor (pendiente de confirmar).

## Buscar en un catalogo

Escriba en el campo "Buscar en este catalogo" para filtrar la lista por nombre.

Mensajes de la lista:

- **"Este catalogo no tiene registros todavia."**: el catalogo esta vacio.
- **"Ningun registro coincide con la busqueda."**: la busqueda no encontro valores.
- Si la carga falla, aparece el aviso con el boton **Reintentar**.

## Catalogos abiertos

Los catalogos de Temas de documentacion, Paises y Editoriales son abiertos: los roles Usuario pueden crear valores nuevos desde el formulario de Documentacion. Solo el administrador puede renombrarlos o darlos de baja desde esta pantalla.
