-- Migracion: vistas_informes_documentacion_2
-- Agrega autor_completo a v_inf_libros para filtrar por nombre o apellido con una sola condicion.

CREATE OR REPLACE VIEW api.v_inf_libros AS
SELECT
  l.id_libro AS id,
  l.titulo,
  t.nombre AS tema,
  l.autor_nombre,
  l.autor_apellidos,
  td.nombre AS tipo_documento,
  l.ano_publicacion,
  ed.nombre AS editorial,
  l.paginas,
  l.nivel,
  idi.nombre AS idioma,
  l.codigo,
  l.notas,
  trim(concat_ws(' ', l.autor_nombre, l.autor_apellidos)) AS autor_completo
FROM api.libros l
LEFT JOIN api.temas t ON t.id_tema = l.id_tema
LEFT JOIN api.tipos_documento td ON td.id_tipo_documento = l.id_tipo_documento
LEFT JOIN api.editoriales ed ON ed.id_editorial = l.id_editorial
LEFT JOIN api.idiomas idi ON idi.id_idioma = l.id_idioma
WHERE l.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_libros TO api_service;

NOTIFY pgrst, 'reload schema';
