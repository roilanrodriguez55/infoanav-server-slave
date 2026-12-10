-- Migracion: vistas_informes_hechos
-- Vista plana de hechos extraordinarios por señal para los informes de la pantalla hechos.

CREATE OR REPLACE VIEW api.v_inf_hechos AS
SELECT
  h.id_hecho AS id,
  h.id_hecho,
  s.id_senal,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  zon.nombre AS zona,
  est.nombre AS estacion,
  cat.nombre AS categoria,
  ts.nombre AS tipo_senal,
  h.fecha::timestamp AS fecha,
  h.hecho,
  h.reporta,
  h.medidas,
  h.perdidas,
  h.costo_mn,
  h.costo_mlc,
  h.vandalico,
  h.concluso,
  h.fecha_conclusion::timestamp AS fecha_conclusion,
  h.observaciones
FROM api.hechos h
JOIN api.senales s ON s.id_senal = h.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
WHERE h.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_hechos TO api_service;

NOTIFY pgrst, 'reload schema';
