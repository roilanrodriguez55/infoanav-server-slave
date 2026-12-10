-- Migracion: vistas_informes
-- Vistas planas de fallas y mantenimientos por señal para informes.

CREATE OR REPLACE VIEW api.v_inf_fallas AS
SELECT
  f.id_falla,
  s.id_senal,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  s.id_zona,
  zon.nombre AS zona,
  s.id_estacion,
  est.nombre AS estacion,
  s.id_categoria,
  cat.nombre AS categoria,
  s.id_tipo,
  ts.nombre AS tipo_senal,
  s.id_modelo,
  mdl.nombre AS modelo,
  f.fecha_falla,
  f.fecha_restablecer,
  (EXTRACT(EPOCH FROM (f.fecha_restablecer - f.fecha_falla)) / 3600)::numeric(12,2) AS duracion_horas,
  (f.fecha_restablecer IS NULL) AS abierta,
  f.id_tipo_falla,
  tf.nombre AS tipo_falla,
  f.causa_de_falla,
  f.id_origen_falla,
  of.nombre AS origen_falla,
  f.reporto,
  f.rescatada,
  f.observaciones
FROM api.fallas f
JOIN api.senales s ON s.id_senal = f.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.tipos_falla tf ON tf.id_tipo_falla = f.id_tipo_falla
LEFT JOIN api.origenes_falla of ON of.id_origen_falla = f.id_origen_falla
WHERE f.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_fallas TO api_service;

CREATE OR REPLACE VIEW api.v_inf_mantenimientos AS
SELECT
  m.id_mantenimiento,
  s.id_senal,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  s.id_zona,
  zon.nombre AS zona,
  s.id_estacion,
  est.nombre AS estacion,
  s.id_categoria,
  cat.nombre AS categoria,
  s.id_tipo,
  ts.nombre AS tipo_senal,
  s.id_modelo,
  mdl.nombre AS modelo,
  m.id_tipo_mant,
  tm.nombre AS tipo_mant,
  m.fecha_inicio,
  m.fecha_finalizacion,
  (EXTRACT(EPOCH FROM (m.fecha_finalizacion - m.fecha_inicio)) / 3600)::numeric(12,2) AS horas_empleadas,
  m.aseguro,
  m.trabajo_realizado,
  m.costo_mn,
  m.costo_mlc,
  m.diesel_lit,
  m.gasolina_lit,
  m.orden
FROM api.mantenimientos m
JOIN api.senales s ON s.id_senal = m.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.tipos_mantenimiento tm ON tm.id_tipo_mant = m.id_tipo_mant
WHERE m.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_mantenimientos TO api_service;

NOTIFY pgrst, 'reload schema';
