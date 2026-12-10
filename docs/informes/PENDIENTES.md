# Informes de SARISMA: pendientes

Estado de la migración de los informes de Access a la vista previa de infoanav (`/informes/:codigo`). Los informes hechos viven en `client/src/informes/def/*.ts` y sus vistas en `prisma/migrations/*vistas_informes*`. Este archivo lista lo que falta y por qué. Las fuentes son los `.md` de `docs/reportes` del material de SARISMA (fuera de este repo) y `NO-EXTRAIDOS.md`.

## Pendiente por fórmula (hay que hacerlo a futuro)

El usuario no tiene todavía las fórmulas. Se calculaban dentro del informe de Access y no se pudieron leer. Sin ellas no se implementan, para no inventar resultados.

- Disponibilidad y fiabilidad: Disp1 y Disp2 de las señales por rango, Disp1 y Disp2 de una señal en un período, Disponibilidad y Fiabilidad de una Empresa, DISPFIAB y DISPFIAB Listado.
- Porcentaje de alistamiento: % de Alist Fllas restablecidas y sin restablecer. En flota, el porcentaje de `v_alistamiento_buques` existe, pero no se expone hasta confirmar la fórmula.
- Conteos y sumas calculados en el informe: Cant Cad, Cant Camb, Cant GrillG, Cant GrillU, Cant Pesos (24 informes, equipamiento), Cantidad de señales C/L por Empresas (variantes de detalle), Plan de Mant por años (Expr2), Plan de Mtto por RgoF (Expr1, conteo de ejecuciones), Consumo en Datos Lumínicos (constante 14 sin explicar).
- Duración de vida útil de equipos (DURAC, TVUREAL, DIAS): 30 informes de reserva (baterías, bombillos, destelladores, linternas, paneles, estructura). La BD no tiene DURAC.
- Historial de fallas por equipo (BATFALLA, DESTFALLA, LRESFALLA, PRESFALLA, ETFALLA): `fallas` solo enlaza a la señal, no al equipo.
- Fuera de servicio con FECHAR (depende de CAT y TNECREP).

## Pendiente por dato o parámetro que no existe

- Columnas de Access sin campo en la BD: CIELUM (el sistema usa `luminica`: L si es verdadero, C en otro caso, supuesto), TNECREP, MTOM, ES, SCR, TIPODEST, PRADAR, MTOP, CLAMP, LINT, TIENER, FAX, TELEX, Género de libros, IMAGEN, tabla Bajas (hoy se usa `senales.fecha_retirada`).
- Parámetros que faltan en `client/src/informes/parametros.ts`: usuario de navegación (Datos para el contrato por Usuarios), catálogo de plantas (Planta Una), grupo de categoría (1, 2 o 3).
- Informes que sí admiten el parámetro pero Access los daba sin él: se dejaron opcionales y hay que confirmarlo.

## Pendiente por confianza baja o sin origen

- Los 21 de `NO-EXTRAIDOS.md` (Fallas por tipo LSM y variantes, Fallas por trim, Fallas por Zona navegable, Fallas todos los tipo y variantes, Resumen de tipo de falla, entre otros). El usuario los buscará a mano en Access.
- Variantes "resumen" que solo muestran totales: no encajan con agrupación y subtotales del sistema actual (Fallas para análisis resumen, Mant por Emp Año y Mes resumen).
- Mant por emp detalle, Mantenimientos por Embarcación, Hechos VAND y Extr de GEOCUBA, Sistema de Fondeo, Datos para el contrato, Bajas de GEOCUBA, LMF1, Profundidad Estac (filtro TIPO en BY, BZ no mapeable).

## Supuestos sin confirmar en Access

- No imputable significa origen distinto de `SISTEMA` (Access filtra ORFALLA distinto de 1).
- Las agrupaciones (por empresa, zona, tipo) se infirieron cuando el doc no las indica.
- Los filtros `neq` descartan las filas con valor nulo (origen o tipo de mantenimiento vacío).
- Salario y carné de identidad salen en los informes de personal para cualquier usuario autenticado. Falta decidir si se limitan a administradores.

## Otros pendientes técnicos

- Las migraciones se aplicaron a la BD local con `psql`. Hay que registrarlas en `_prisma_migrations` (`prisma migrate resolve --applied`) o ejecutar `npm run migrate`.
- Ningún informe se probó todavía en el navegador (impresión real, PDF y Excel con datos). Ardia no tenía el control por socket activo.
- Numeración de páginas en el pie de impresión.
- La BD local no tiene datos para `equipamientos_senal`, `buque_maquinas`, `buque_plantas` ni bajas, así que esas vistas no se probaron con filas reales.
