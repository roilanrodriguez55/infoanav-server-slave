-- Migracion: vistas_informes_equipamiento_2
-- Alistamientos de plantas (fuera de servicio) y ficha de planta con su serie para los informes de equipamiento.

CREATE OR REPLACE VIEW api.v_inf_equipamiento_plantas_fs AS
SELECT
  pf.id_planta_falla AS id,
  p.id_empresa,
  emp.nombre AS empresa,
  s.codigo_lsm,
  p.faro_texto AS faro,
  p.numero,
  pf.fecha_fs,
  pf.fecha_restablecimiento,
  pf.causa
FROM api.plantas_fallas pf
JOIN api.plantas p ON p.id_planta = pf.id_planta AND p.deleted_at IS NULL
LEFT JOIN api.empresas emp ON emp.id_empresa = p.id_empresa
LEFT JOIN api.senales s ON s.id_senal = p.id_senal
WHERE pf.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_equipamiento_plantas_fs TO api_service;

CREATE OR REPLACE VIEW api.v_inf_equipamiento_planta_ficha AS
SELECT
  p.id_planta AS id,
  p.id_empresa,
  emp.nombre AS empresa,
  s.codigo_lsm,
  p.faro_texto AS faro,
  p.numero,
  p.marca,
  p.modelo,
  p.potencia,
  p.inventario,
  p.consumo,
  p.voltaje,
  p.frecuencia,
  p.serie,
  p.observaciones
FROM api.plantas p
LEFT JOIN api.empresas emp ON emp.id_empresa = p.id_empresa
LEFT JOIN api.senales s ON s.id_senal = p.id_senal
WHERE p.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_equipamiento_planta_ficha TO api_service;

NOTIFY pgrst, 'reload schema';
