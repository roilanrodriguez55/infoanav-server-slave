-- Migracion: vistas_informes_senales_2
-- Ficha completa de la señal (atributos fisicos, luminicos y catalogos) para los informes de senales,
-- vista de LMF y categoria en la vista de señales fuera de servicio.

CREATE OR REPLACE VIEW api.v_inf_senales_ficha AS
SELECT
  s.id_senal AS id,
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
  mat.nombre AS material,
  frm.nombre AS forma,
  col.nombre AS color_estructura,
  colz.nombre AS color_luz,
  car.nombre AS caracteristica,
  CASE WHEN s.luminica THEN 'L' ELSE 'C' END AS cielum,
  s.luminica,
  s.altura,
  s.elevacion,
  s.profundidad,
  s.latitud,
  s.longitud,
  s.ubicacion,
  s.alcancegeografico,
  s.alcanceluminico,
  s.intensidadluminica,
  s.periodo,
  s.tiempoluz,
  s.oscuridad,
  s.consumodestellador,
  s.potenciabombillo,
  s.voltagebombillo,
  s.control_distancia,
  s.observaciones,
  s.fecha_instalacion,
  s.fecha_retirada,
  un.nombre AS usuario,
  edo.nombre AS estado,
  mr.nombre AS mar
FROM api.senales s
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.estaciones est ON est.id_estacion = s.id_estacion
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.materiales mat ON mat.id_material = s.id_material
LEFT JOIN api.formas frm ON frm.id_forma = s.id_forma
LEFT JOIN api.colores col ON col.id_color = s.id_color
LEFT JOIN api.colores_luz colz ON colz.id_colorluz = s.id_colorluz
LEFT JOIN api.caracteristicas car ON car.id_caracteristica = s.id_caracteristica
LEFT JOIN api.usuarios_navegacion un ON un.id_usuario_navegacion = s.id_usuario_navegacion
LEFT JOIN api.estados edo ON edo.id_estado = s.id_estado
LEFT JOIN api.mares mr ON mr.id_mar = s.id_mar
WHERE s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_senales_ficha TO api_service;

CREATE OR REPLACE VIEW api.v_inf_lmf AS
SELECT
  l.id_lmf AS id,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  s.id_zona,
  zon.nombre AS zona,
  s.id_categoria,
  cat.nombre AS categoria,
  ts.nombre AS tipo_senal,
  mdl.nombre AS modelo,
  mat.nombre AS material,
  CASE WHEN s.luminica THEN 'L' ELSE 'C' END AS cielum,
  s.profundidad,
  s.latitud,
  s.longitud,
  l.fecha_leva,
  l.fecha_fondeo,
  l.marea,
  l.mar,
  l.viento,
  l.estado_tiempo,
  l.metodo_posicion,
  l.tipo_fondo,
  l.dirigente,
  l.buque_ejecutor,
  l.capitan,
  l.responsable,
  l.cadena_cantidad,
  l.cadena_diametro,
  l.pesos_muertos_cantidad,
  l.pesos_muertos_tipo,
  l.grilletes_union_cantidad,
  l.grilletes_union_tipo,
  l.grillete_giratorio,
  l.brida_tipo,
  l.brida_cantidad,
  l.observaciones
FROM api.lmf l
JOIN api.senales s ON s.id_senal = l.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.materiales mat ON mat.id_material = s.id_material
WHERE l.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_lmf TO api_service;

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
  f.observaciones,
  s.id_categoria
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

NOTIFY pgrst, 'reload schema';
