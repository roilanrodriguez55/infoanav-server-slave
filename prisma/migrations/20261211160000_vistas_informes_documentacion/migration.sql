-- Migracion: vistas_informes_documentacion
-- Vistas planas de libros y prestamos para informes. Las fechas van como texto dd/mm/yyyy
-- porque el formato de informes solo muestra fecha con hora.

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
  l.notas
FROM api.libros l
LEFT JOIN api.temas t ON t.id_tema = l.id_tema
LEFT JOIN api.tipos_documento td ON td.id_tipo_documento = l.id_tipo_documento
LEFT JOIN api.editoriales ed ON ed.id_editorial = l.id_editorial
LEFT JOIN api.idiomas idi ON idi.id_idioma = l.id_idioma
WHERE l.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_libros TO api_service;

CREATE OR REPLACE VIEW api.v_inf_prestamos AS
SELECT
  p.id_prestamo AS id,
  p.fecha_prestamo,
  to_char(p.fecha_prestamo, 'DD/MM/YYYY') AS prestamo,
  to_char(p.fecha_a_devolver, 'DD/MM/YYYY') AS a_devolver,
  to_char(p.fecha_devolucion, 'DD/MM/YYYY') AS devolucion,
  p.quien_presta,
  p.a_quien,
  p.estado_entrega,
  p.estado_devolucion,
  l.titulo,
  t.nombre AS tema,
  l.autor_nombre,
  l.autor_apellidos,
  l.ano_publicacion,
  ed.nombre AS editorial,
  l.paginas,
  l.nivel,
  idi.nombre AS idioma,
  l.precio,
  to_char(l.fecha_compra, 'DD/MM/YYYY') AS fecha_compra,
  l.tipo_portada,
  l.notas
FROM api.prestamos p
JOIN api.libros l ON l.id_libro = p.id_libro
LEFT JOIN api.temas t ON t.id_tema = l.id_tema
LEFT JOIN api.editoriales ed ON ed.id_editorial = l.id_editorial
LEFT JOIN api.idiomas idi ON idi.id_idioma = l.id_idioma
WHERE p.deleted_at IS NULL AND l.deleted_at IS NULL;

GRANT SELECT ON api.v_inf_prestamos TO api_service;

NOTIFY pgrst, 'reload schema';
