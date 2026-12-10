-- Migracion: vistas_informes_plan
-- Vista plana del plan de mantenimiento por señal para informes.

CREATE OR REPLACE VIEW api.v_inf_plan AS
SELECT
  p.id_plan_mantenimiento AS id,
  s.id_senal,
  s.codigo_lsm,
  s.nombre AS nombre_senal,
  s.id_empresa,
  emp.nombre AS empresa,
  s.id_zona,
  zon.nombre AS zona,
  s.id_categoria,
  cat.nombre AS categoria,
  s.id_tipo,
  ts.nombre AS tipo_senal,
  s.id_modelo,
  mdl.nombre AS modelo,
  p.id_tipo_mant,
  tm.nombre AS tipo_mant,
  p.fecha_plan,
  p.fecha_cumplida,
  p.trabajo_medios,
  p.observaciones,
  p.id_mantenimiento
FROM api.plan_mantenimiento p
JOIN api.senales s ON s.id_senal = p.id_senal
LEFT JOIN api.empresas emp ON emp.id_empresa = s.id_empresa
LEFT JOIN api.zonas zon ON zon.id_zona = s.id_zona
LEFT JOIN api.categorias cat ON cat.id_categoria = s.id_categoria
LEFT JOIN api.tipos_senal ts ON ts.id_tipo = s.id_tipo
LEFT JOIN api.modelos_senal mdl ON mdl.id_modelo = s.id_modelo
LEFT JOIN api.tipos_mantenimiento tm ON tm.id_tipo_mant = p.id_tipo_mant
WHERE p.deleted_at IS NULL AND s.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_plan TO api_service;

NOTIFY pgrst, 'reload schema';
