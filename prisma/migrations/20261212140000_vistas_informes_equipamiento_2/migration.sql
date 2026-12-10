-- Migracion: vistas_informes_equipamiento_2
-- Equipos de reserva (baterias, bombillos, destelladores, linternas, paneles, estructuras) con su LSM inicial,
-- garantia y observaciones, para los informes por tipo de equipo.

CREATE OR REPLACE VIEW api.v_inf_equipos_reserva AS
SELECT
  v.id_equipo AS id,
  v.id_empresa,
  v.id_tipo_equipamiento,
  v.tipo_nombre AS tipo_equipo,
  v.numero_inventario,
  v.modelo_nombre AS modelo,
  v.empresa_nombre AS empresa,
  s0.codigo_lsm AS codigo_lsm_inicial,
  v.codigo_lsm,
  v.ubicacion_nombre AS ubicacion,
  v.fuera_servicio,
  v.proveedor,
  to_char(v.fecha_inicio_servicio, 'DD/MM/YYYY') AS inicio_servicio,
  v.vida_util_dias AS vida_util,
  v.garantia,
  v.observaciones
FROM api.v_equipos v
LEFT JOIN api.senales s0 ON s0.id_senal = v.id_senal_inicial;

GRANT SELECT ON api.v_inf_equipos_reserva TO api_service;

NOTIFY pgrst, 'reload schema';
