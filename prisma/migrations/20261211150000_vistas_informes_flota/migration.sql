-- Migracion: vistas_informes_flota
-- Vistas planas de buques y personal para informes de la pantalla flota.
-- Las fechas salen como texto dd/mm/yyyy para que no cambie el dia por la zona horaria.

CREATE OR REPLACE VIEW api.v_inf_buques AS
SELECT
  b.id_buque AS id,
  b.id_buque,
  b.buque,
  b.nombre_buque,
  b.proyecto,
  b.id_empresa,
  emp.nombre AS empresa,
  b.basificacion,
  b.ano_construccion,
  b.material_casco,
  b.especialidad,
  b.autonomia,
  b.lista,
  b.tarifa_mn,
  b.tarifa_mlc,
  b.horas_trabajo,
  b.desplazamiento,
  b.velocidad,
  b.folio,
  b.color,
  b.tripulantes,
  b.no_tripulantes,
  b.eslora,
  b.manga,
  b.calado,
  b.puntal,
  b.franco_borda,
  b.capacidad_combustible,
  b.capacidad_aceite,
  b.capacidad_agua,
  b.area_bodega,
  b.area_navegacion,
  b.numeral,
  b.puerto_matricula,
  b.registro,
  b.arqueo_bruto,
  b.arqueo_neto,
  to_char(b.cert_navegabilidad_inspeccion, 'DD/MM/YYYY') AS cert_navegabilidad_inspeccion,
  to_char(b.cert_navegabilidad_expedicion, 'DD/MM/YYYY') AS cert_navegabilidad_expedicion,
  to_char(b.cert_navegabilidad_vence, 'DD/MM/YYYY') AS cert_navegabilidad_vence,
  to_char(b.cert_linea_carga_inspeccion, 'DD/MM/YYYY') AS cert_linea_carga_inspeccion,
  to_char(b.fecha_visado, 'DD/MM/YYYY') AS fecha_visado,
  to_char(b.vigencia_visado, 'DD/MM/YYYY') AS vigencia_visado,
  b.condicionamientos,
  b.equipo_hf,
  b.equipo_vhf
FROM api.buques b
LEFT JOIN api.empresas emp ON emp.id_empresa = b.id_empresa
WHERE b.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_buques TO api_service;

CREATE OR REPLACE VIEW api.v_inf_personal AS
SELECT
  p.id_persona AS id,
  p.id_persona,
  p.id_empresa,
  emp.nombre AS empresa,
  p.nombre,
  p.primer_apellido,
  p.segundo_apellido,
  p.cargo,
  p.radica_en,
  p.telefono,
  p.carne_identidad,
  to_char(p.fecha_nacimiento, 'DD/MM/YYYY') AS fecha_nacimiento,
  p.salario,
  p.escolaridad,
  p.cargos_anteriores,
  p.cursos_recibidos,
  p.necesidad_cursos
FROM api.personal p
LEFT JOIN api.empresas emp ON emp.id_empresa = p.id_empresa
WHERE p.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_personal TO api_service;

NOTIFY pgrst, 'reload schema';
