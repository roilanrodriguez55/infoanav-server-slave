-- Migracion: vistas_informes_equipamiento
-- Vistas planas de equipos (con su ubicacion actual) y grupos electrogenos para los informes de equipamiento.

CREATE OR REPLACE VIEW api.v_inf_equipos AS
SELECT
  v.id_equipo AS id,
  v.id_empresa,
  v.tipo_nombre AS tipo_equipo,
  v.numero_inventario,
  v.modelo_nombre AS modelo,
  v.empresa_nombre AS empresa,
  v.codigo_lsm,
  v.senal_nombre AS nombre_senal,
  v.ubicacion_nombre AS ubicacion,
  v.fuera_servicio,
  v.proveedor,
  to_char(v.fecha_inicio_servicio, 'DD/MM/YYYY') AS inicio_servicio,
  v.vida_util_dias AS vida_util,
  v.dias_vida_restantes,
  -v.dias_vida_restantes AS dias_vencidos
FROM api.v_equipos v;

GRANT SELECT ON api.v_inf_equipos TO api_service;

CREATE OR REPLACE VIEW api.v_inf_plantas AS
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
  p.observaciones
FROM api.plantas p
LEFT JOIN api.empresas emp ON emp.id_empresa = p.id_empresa
LEFT JOIN api.senales s ON s.id_senal = p.id_senal
WHERE p.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_plantas TO api_service;

NOTIFY pgrst, 'reload schema';
