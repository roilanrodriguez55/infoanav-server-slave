-- Migracion: vistas_informes_estadisticas_2
-- Señales (una fila por señal, cantidad = 1 para sumar) y baterias instaladas para los informes de estadisticas.

CREATE OR REPLACE VIEW api.v_inf_est_senales AS
SELECT
  s.id_senal AS id,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  emp.nombre AS empresa,
  zon.nombre AS zona,
  est.nombre AS estacion,
  ts.nombre AS tipo,
  cat.nombre AS categoria,
  cx.nombre AS complejidad,
  un.nombre AS usuario_navegacion,
  CASE WHEN s.luminica THEN 'L' ELSE 'C' END AS cielum,
  s.fecha_retirada,
  1 AS cantidad
FROM api.senales s
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.complejidades cx ON cx.id_complejidad = s.id_complejidad
LEFT JOIN api.usuarios_navegacion un ON un.id_usuario_navegacion = s.id_usuario_navegacion
WHERE s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_est_senales TO api_service;

CREATE OR REPLACE VIEW api.v_inf_est_baterias AS
SELECT
  eq.id_equipamiento AS id,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  emp.nombre AS empresa,
  te.nombre AS tipo_equipamiento,
  eq.num_inventario,
  eq.cantidad
FROM api.equipamientos_senal eq
JOIN api.senales s ON s.id_senal = eq.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.tipos_equipamiento te ON te.id_tipo_equipamiento = eq.id_tipo_equipamiento
WHERE eq.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_est_baterias TO api_service;

NOTIFY pgrst, 'reload schema';
