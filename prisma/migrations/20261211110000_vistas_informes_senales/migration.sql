-- Migracion: vistas_informes_senales
-- Vistas planas de señales, fallas abiertas y RACON para informes de la pantalla senales.

CREATE OR REPLACE VIEW api.v_inf_senales AS
SELECT
  s.id_senal AS id,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  zon.nombre AS zona,
  cat.nombre AS categoria,
  ts.nombre AS tipo_senal,
  mdl.nombre AS modelo,
  mat.nombre AS material,
  s.altura,
  s.fecha_retirada
FROM api.senales s
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.materiales mat ON mat.id_material = s.id_material
WHERE s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_senales TO api_service;

CREATE OR REPLACE VIEW api.v_inf_senales_fuera_servicio AS
SELECT
  f.id_falla AS id,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  emp.nombre AS empresa,
  zon.nombre AS zona,
  cat.nombre AS categoria,
  ts.nombre AS tipo_senal,
  mdl.nombre AS modelo,
  f.fecha_falla,
  tf.nombre AS tipo_falla,
  f.causa_de_falla,
  f.reporto,
  f.rescatada,
  f.observaciones
FROM api.fallas f
JOIN api.senales s ON s.id_senal = f.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.tipos_falla tf ON tf.id_tipo_falla = f.id_tipo_falla
WHERE f.deleted_at IS NULL AND s.deleted_at IS NULL AND f.fecha_restablecer IS NULL;

GRANT SELECT ON api.v_inf_senales_fuera_servicio TO api_service;

CREATE OR REPLACE VIEW api.v_inf_racon AS
SELECT
  r.id_racon AS id,
  r.numero_orden,
  s.codigo_lsm,
  r.nombre,
  emp.nombre AS empresa,
  est.nombre AS estacion,
  r.tipo,
  r.banda,
  r.frecuencia,
  r.barrido,
  r.supresion_lobulo_lateral,
  r.pulso,
  r.modo_servicio,
  r.identificador,
  r.largo_identificador,
  r.alcance,
  r.sensibilidad,
  r.retardo_pulso,
  r.antena_tipo,
  r.antena_ganancia,
  r.antena_directividad,
  r.antena_polarizacion,
  r.dimensiones,
  r.peso,
  r.color,
  r.energia,
  r.consumo,
  r.fecha_inicio,
  r.fecha_baja
FROM api.racon r
JOIN api.senales s ON s.id_senal = r.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = r.id_empresa
LEFT JOIN api.estaciones est ON est.id_estacion = r.id_estacion
WHERE r.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_racon TO api_service;

NOTIFY pgrst, 'reload schema';
