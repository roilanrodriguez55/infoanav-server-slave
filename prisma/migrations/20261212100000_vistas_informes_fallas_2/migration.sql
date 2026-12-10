-- Migracion: vistas_informes_fallas_2
-- Vista plana de todas las fallas con los campos que faltaban en api.v_inf_fallas (id unico, zona y categoria por id,
-- fecha proxima, ANA, transmite y RG) para los informes de la pantalla fallas.

CREATE OR REPLACE VIEW api.v_inf_fallas_detalle AS
SELECT
  f.id_falla AS id,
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
  ts.nombre AS tipo_senal,
  mdl.nombre AS modelo,
  f.fecha_falla,
  f.fecha_restablecer,
  (EXTRACT(EPOCH FROM (f.fecha_restablecer - f.fecha_falla)) / 3600)::numeric(12,2) AS duracion_horas,
  f.id_tipo_falla,
  tf.nombre AS tipo_falla,
  f.causa_de_falla,
  f.id_origen_falla,
  orf.nombre AS origen_falla,
  f.reporto,
  f.rescatada,
  f.observaciones,
  f.fecha_pronost_restablecer AS fecha_pronostico_restablecer,
  f.transmite,
  f.anar,
  f.rg
FROM api.fallas f
JOIN api.senales s ON s.id_senal = f.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.tipos_falla tf ON tf.id_tipo_falla = f.id_tipo_falla
LEFT JOIN api.origenes_falla orf ON orf.id_origen_falla = f.id_origen_falla
WHERE f.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_fallas_detalle TO api_service;

NOTIFY pgrst, 'reload schema';
