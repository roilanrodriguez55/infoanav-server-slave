-- Migracion: vistas_informes_flota_2
-- Vistas para los informes de buques (ficha, maquinaria, plantas, equipos), alistamiento por mes
-- y personal con nombre completo. Las fechas salen como texto dd/mm/yyyy para que no cambie el dia.

CREATE OR REPLACE VIEW api.v_inf_flota_buques AS
WITH maquinas AS (
  SELECT
    id_buque,
    MAX(tipo) FILTER (WHERE orden = 1) AS tipo_maq1,
    MAX(tipo) FILTER (WHERE orden = 2) AS tipo_maq2,
    MAX(tipo) FILTER (WHERE orden = 3) AS tipo_maq3,
    MAX(ano) FILTER (WHERE orden = 1) AS ano_maq1,
    MAX(ano) FILTER (WHERE orden = 2) AS ano_maq2,
    MAX(ano) FILTER (WHERE orden = 3) AS ano_maq3,
    MAX(serie) FILTER (WHERE orden = 1) AS serie_maq1,
    MAX(serie) FILTER (WHERE orden = 2) AS serie_maq2,
    MAX(serie) FILTER (WHERE orden = 3) AS serie_maq3,
    MAX(ncc) FILTER (WHERE orden = 1) AS ncc_mot1,
    MAX(ncc) FILTER (WHERE orden = 2) AS ncc_mot2,
    MAX(ncc) FILTER (WHERE orden = 3) AS ncc_mot3,
    MAX(ncl) FILTER (WHERE orden = 1) AS ncl_mot1,
    MAX(ncl) FILTER (WHERE orden = 2) AS ncl_mot2,
    MAX(ncl) FILTER (WHERE orden = 3) AS ncl_mot3,
    MAX(potencia) FILTER (WHERE orden = 1) AS pot_mot1,
    MAX(potencia) FILTER (WHERE orden = 2) AS pot_mot2,
    MAX(potencia) FILTER (WHERE orden = 3) AS pot_mot3
  FROM (
    SELECT m.*, row_number() OVER (PARTITION BY m.id_buque ORDER BY m.created_at, m.id_buque_maquina) AS orden
    FROM api.buque_maquinas m
    WHERE m.deleted_at IS NULL
  ) x
  GROUP BY id_buque
),
plantas AS (
  SELECT
    id_buque,
    MAX(tipo) FILTER (WHERE orden = 1) AS tipo_planta1,
    MAX(tipo) FILTER (WHERE orden = 2) AS tipo_planta2,
    MAX(tipo) FILTER (WHERE orden = 3) AS tipo_planta3,
    MAX(ano) FILTER (WHERE orden = 1) AS ano_planta1,
    MAX(ano) FILTER (WHERE orden = 2) AS ano_planta2,
    MAX(ano) FILTER (WHERE orden = 3) AS ano_planta3,
    MAX(serie) FILTER (WHERE orden = 1) AS serie_planta1,
    MAX(serie) FILTER (WHERE orden = 2) AS serie_planta2,
    MAX(serie) FILTER (WHERE orden = 3) AS serie_planta3,
    MAX(voltaje) FILTER (WHERE orden = 1) AS volt_planta1,
    MAX(voltaje) FILTER (WHERE orden = 2) AS volt_planta2,
    MAX(voltaje) FILTER (WHERE orden = 3) AS volt_planta3,
    MAX(ncc) FILTER (WHERE orden = 1) AS ncc_planta1,
    MAX(ncc) FILTER (WHERE orden = 2) AS ncc_planta2,
    MAX(ncc) FILTER (WHERE orden = 3) AS ncc_planta3
  FROM (
    SELECT p.*, row_number() OVER (PARTITION BY p.id_buque ORDER BY p.created_at, p.id_buque_planta) AS orden
    FROM api.buque_plantas p
    WHERE p.deleted_at IS NULL
  ) x
  GROUP BY id_buque
)
SELECT
  b.id_buque AS id,
  b.id_buque,
  b.buque,
  b.nombre_buque,
  b.numero_inventario,
  b.propuesto_baja,
  b.proyecto,
  b.id_empresa,
  emp.nombre AS empresa,
  b.basificacion,
  b.ano_construccion,
  b.material_casco,
  b.especialidad,
  b.autonomia,
  b.valor_inicial,
  b.vida_economica,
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
  b.tipo_propela,
  b.cantidad_propelas,
  b.cantidad_motores,
  b.izaje_principal_mecanismo,
  b.izaje_principal_largo_brazo,
  b.izaje_principal_capacidad,
  b.izaje_auxiliar_mecanismo,
  b.izaje_auxiliar_largo_brazo,
  b.izaje_auxiliar_capacidad,
  b.chalecos,
  b.aros,
  b.embarcacion_salvamento,
  b.capacidad_embarcacion_salvamento,
  b.extintores_agua,
  b.extintores_co2,
  b.extintores_espuma,
  b.extintores_polvo,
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
  b.equipo_vhf,
  m.tipo_maq1, m.tipo_maq2, m.tipo_maq3,
  m.ano_maq1, m.ano_maq2, m.ano_maq3,
  m.serie_maq1, m.serie_maq2, m.serie_maq3,
  m.ncc_mot1, m.ncc_mot2, m.ncc_mot3,
  m.ncl_mot1, m.ncl_mot2, m.ncl_mot3,
  m.pot_mot1, m.pot_mot2, m.pot_mot3,
  p.tipo_planta1, p.tipo_planta2, p.tipo_planta3,
  p.ano_planta1, p.ano_planta2, p.ano_planta3,
  p.serie_planta1, p.serie_planta2, p.serie_planta3,
  p.volt_planta1, p.volt_planta2, p.volt_planta3,
  p.ncc_planta1, p.ncc_planta2, p.ncc_planta3
FROM api.buques b
LEFT JOIN api.empresas emp ON emp.id_empresa = b.id_empresa
LEFT JOIN maquinas m ON m.id_buque = b.id_buque
LEFT JOIN plantas p ON p.id_buque = b.id_buque
WHERE b.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_flota_buques TO api_service;

-- Alistamiento por buque y mes, con los datos del buque para el encabezado.
CREATE OR REPLACE VIEW api.v_inf_flota_alistamiento AS
SELECT
  a.id_alistamiento AS id,
  a.id_buque,
  a.buque,
  a.id_empresa,
  emp.nombre AS empresa,
  b.proyecto,
  b.ano_construccion,
  b.material_casco,
  b.basificacion,
  b.especialidad,
  b.eslora,
  b.manga,
  b.calado,
  b.puntal,
  b.desplazamiento,
  a.ano,
  a.mes,
  to_char(make_date(a.ano, a.mes, 1), 'YYYY-MM') AS periodo,
  t.nombre AS tipo_alistamiento,
  a.descripcion,
  a.observaciones,
  to_char(a.fecha_fs, 'DD/MM/YYYY') AS fecha_fs,
  to_char(a.fecha_alistamiento, 'DD/MM/YYYY') AS fecha_alistamiento,
  a.dias_mision_mes,
  a.dias_mision_acum,
  a.dias_fs_mes,
  a.dias_fs_acum
FROM api.v_alistamiento_buques a
JOIN api.buques b ON b.id_buque = a.id_buque
LEFT JOIN api.empresas emp ON emp.id_empresa = b.id_empresa
LEFT JOIN api.tipos_alistamiento t ON t.id_tipo_alistamiento = a.id_tipo_alistamiento;

GRANT SELECT ON api.v_inf_flota_alistamiento TO api_service;

-- Personal con el nombre completo, para filtrar por nombre o apellido.
CREATE OR REPLACE VIEW api.v_inf_flota_personal AS
SELECT
  p.id_persona AS id,
  p.id_persona,
  p.id_empresa,
  emp.nombre AS empresa,
  p.nombre,
  p.primer_apellido,
  p.segundo_apellido,
  concat_ws(' ', p.nombre, p.primer_apellido, p.segundo_apellido) AS nombre_completo,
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

GRANT SELECT ON api.v_inf_flota_personal TO api_service;

NOTIFY pgrst, 'reload schema';
