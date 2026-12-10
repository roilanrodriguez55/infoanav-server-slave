-- La cantidad de una linea de equipamiento no puede superar los equipos del tipo
-- sin señal asignada (en servicio) que hay en el inventario.
CREATE OR REPLACE FUNCTION api.validar_cantidad_equipamiento()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  _disponibles integer;
  _asignados integer;
BEGIN
  IF NEW.deleted_at IS NOT NULL OR NEW.id_tipo_equipamiento IS NULL OR NEW.cantidad IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO _disponibles
  FROM api.v_equipos
  WHERE id_tipo_equipamiento = NEW.id_tipo_equipamiento
    AND id_senal_actual IS NULL
    AND NOT coalesce(vida_util_cumplida, false);

  -- Otras lineas del mismo tipo en la misma señal comparten el cupo.
  SELECT coalesce(sum(cantidad), 0) INTO _asignados
  FROM api.equipamientos_senal
  WHERE id_senal = NEW.id_senal
    AND id_tipo_equipamiento = NEW.id_tipo_equipamiento
    AND deleted_at IS NULL
    AND id_equipamiento IS DISTINCT FROM NEW.id_equipamiento;

  IF NEW.cantidad + _asignados > _disponibles THEN
    RAISE EXCEPTION 'La cantidad supera los equipos disponibles de este tipo (disponibles: %)', _disponibles
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS trg_validar_cantidad_equipamiento ON api.equipamientos_senal;
CREATE TRIGGER trg_validar_cantidad_equipamiento
  BEFORE INSERT OR UPDATE OF cantidad, id_tipo_equipamiento ON api.equipamientos_senal
  FOR EACH ROW EXECUTE FUNCTION api.validar_cantidad_equipamiento();
