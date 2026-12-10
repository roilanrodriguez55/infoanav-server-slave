-- Migracion: vistas_informes_mantenimientos_2
-- Vista plana de mantenimientos con los campos de ejecucion (estado, introdujo, transmite, rg) que no trae v_inf_mantenimientos.

CREATE OR REPLACE VIEW api.v_inf_mant_detalle AS
SELECT
  m.id_mantenimiento AS id,
  s.id_senal,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  s.id_zona,
  zon.nombre AS zona,
  s.id_tipo,
  ts.nombre AS tipo_senal,
  m.id_tipo_mant,
  tm.nombre AS tipo_mant,
  m.fecha_inicio,
  m.fecha_finalizacion,
  (EXTRACT(EPOCH FROM (m.fecha_finalizacion - m.fecha_inicio)) / 3600)::numeric(12,2) AS horas_empleadas,
  m.aseguro,
  m.id_estado_senal,
  est.nombre AS estado,
  m.trabajo_realizado,
  m.costo_mn,
  m.costo_mlc,
  m.diesel_lit,
  m.gasolina_lit,
  m.orden,
  m.introdujo,
  m.transmite,
  m.rg
FROM api.mantenimientos m
JOIN api.senales s ON s.id_senal = m.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.tipos_mantenimiento tm ON tm.id_tipo_mant = m.id_tipo_mant
LEFT JOIN api.estados_senal est ON est.id_estado_senal = m.id_estado_senal
WHERE m.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_mant_detalle TO api_service;

NOTIFY pgrst, 'reload schema';
