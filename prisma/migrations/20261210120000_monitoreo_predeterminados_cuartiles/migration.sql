-- Migracion: monitoreo_predeterminados_cuartiles
-- Sensores predeterminados protegidos, categorias y unidades nuevas, tipo de senal virtual,
-- historial de cuartiles por sensor y vista de la ultima medicion por senal y sensor.

ALTER TABLE api.sensores ADD COLUMN IF NOT EXISTS es_predeterminado boolean NOT NULL DEFAULT false;
ALTER TABLE api.sensores ADD COLUMN IF NOT EXISTS limites_automaticos boolean NOT NULL DEFAULT true;
ALTER TABLE api.senales ADD COLUMN IF NOT EXISTS es_virtual boolean NOT NULL DEFAULT false;

-- Semillas. Se ejecutan sin claims de PostgREST, como dueño de la base.
INSERT INTO api.categorias_sensor (nombre)
SELECT v.nombre FROM (VALUES ('METEOROLOGICO'), ('SEGURIDAD_MARITIMA')) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.categorias_sensor c WHERE c.nombre = v.nombre);

INSERT INTO api.unidades_medida (nombre)
SELECT v.nombre FROM (VALUES ('Grados decimales'), ('ºC'), ('V'), ('%'), ('hPa')) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.unidades_medida u WHERE u.nombre = v.nombre);

-- Las claves son el protocolo de los dispositivos existentes: no se renombran.
INSERT INTO api.sensores (nombre, clave_medicion, id_categoria_sensor, id_unidad_medida, es_predeterminado, limites_automaticos)
SELECT v.nombre, v.clave, c.id_categoria_sensor, u.id_unidad_medida, true, v.automatico
FROM (VALUES
  ('Temperatura', 'temp', 'ºC', 'METEOROLOGICO', true),
  ('Temperatura del agua', 'tempAgua', 'ºC', 'METEOROLOGICO', true),
  ('Presion barometrica', 'presionBar', 'hPa', 'METEOROLOGICO', true),
  ('Humedad', 'hum', '%', 'METEOROLOGICO', true),
  ('Bateria', 'battery', 'V', 'SEGURIDAD_MARITIMA', true),
  ('Latitud', 'lat', 'Grados decimales', 'SEGURIDAD_MARITIMA', false),
  ('Longitud', 'long', 'Grados decimales', 'SEGURIDAD_MARITIMA', false),
  ('Luz', 'light', 'Booleano', 'SEGURIDAD_MARITIMA', false)
) AS v(nombre, clave, unidad, categoria, automatico)
JOIN api.categorias_sensor c ON c.nombre = v.categoria AND c.deleted_at IS NULL
JOIN api.unidades_medida u ON u.nombre = v.unidad AND u.deleted_at IS NULL
WHERE NOT EXISTS (
  -- Por nombre o por clave: un sensor creado a mano con la misma clave no debe romper la migracion (indice unico)
  SELECT 1 FROM api.sensores s
  WHERE s.deleted_at IS NULL AND (lower(s.nombre) = lower(v.nombre) OR s.clave_medicion = v.clave)
);

-- Baja logica de las categorias y unidades sembradas antes que ya no se usan.
UPDATE api.categorias_sensor c
SET deleted_at = now()
WHERE c.nombre IN ('Ambiental', 'Energia', 'Iluminacion', 'Posicion')
  AND c.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM api.sensores s WHERE s.id_categoria_sensor = c.id_categoria_sensor);

UPDATE api.unidades_medida u
SET deleted_at = now()
WHERE u.nombre IN ('Grados Celsius', 'Porcentaje', 'Voltio', 'Amperio', 'Metro')
  AND u.deleted_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM api.sensores s WHERE s.id_unidad_medida = u.id_unidad_medida);

-- Proteccion de sensores predeterminados. Sin claims (migraciones) todo se permite.
-- Con claims (peticiones por PostgREST) no se crean, no se marcan ni se dan de baja, y no cambian nombre, clave o unidad.
-- Va antes de trg_set_audit_fields por orden alfabetico de los triggers BEFORE.
CREATE OR REPLACE FUNCTION api.proteger_sensor_predeterminado()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF coalesce(nullif(current_setting('request.jwt.claims', true), ''), '') = '' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.es_predeterminado THEN
      RAISE EXCEPTION 'Solo las migraciones pueden crear sensores predeterminados';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.es_predeterminado IS DISTINCT FROM OLD.es_predeterminado THEN
    RAISE EXCEPTION 'Solo las migraciones pueden cambiar si un sensor es predeterminado';
  END IF;

  IF OLD.es_predeterminado AND (
    NEW.deleted_at IS NOT NULL
    OR NEW.clave_medicion IS DISTINCT FROM OLD.clave_medicion
    OR NEW.id_unidad_medida IS DISTINCT FROM OLD.id_unidad_medida
    OR NEW.nombre IS DISTINCT FROM OLD.nombre
  ) THEN
    RAISE EXCEPTION 'Los sensores predeterminados no se pueden eliminar ni cambiar su nombre, clave o unidad';
  END IF;

  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS trg_proteger_sensor_predeterminado ON api.sensores;
CREATE TRIGGER trg_proteger_sensor_predeterminado
  BEFORE INSERT OR UPDATE ON api.sensores
  FOR EACH ROW EXECUTE FUNCTION api.proteger_sensor_predeterminado();

-- Al dar de baja un sensor (rl_soft_delete lo convierte en UPDATE) se dan de baja sus vinculos con senales.
CREATE OR REPLACE FUNCTION api.baja_vinculos_sensor()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
    UPDATE api.senal_sensor
    SET deleted_at = NEW.deleted_at
    WHERE id_sensor = NEW.id_sensor
      AND deleted_at IS NULL;
  END IF;
  RETURN NULL;
END
$$;

DROP TRIGGER IF EXISTS trg_baja_vinculos_sensor ON api.sensores;
CREATE TRIGGER trg_baja_vinculos_sensor
  AFTER UPDATE ON api.sensores
  FOR EACH ROW EXECUTE FUNCTION api.baja_vinculos_sensor();

-- Historial de cuartiles calculados por sensor. Sin soft delete ni auditoria, como mediciones.
CREATE TABLE IF NOT EXISTS api.sensores_cuartiles (
  id_sensor_cuartil uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  id_sensor uuid NOT NULL REFERENCES api.sensores (id_sensor),
  calculado_en timestamp with time zone NOT NULL DEFAULT now(),
  muestras integer NOT NULL,
  q1 double precision,
  mediana double precision,
  q3 double precision,
  iqr double precision,
  limite_inferior double precision,
  limite_superior double precision,
  atipicos integer NOT NULL DEFAULT 0,
  aplicado boolean NOT NULL DEFAULT false,
  motivo text
);

CREATE INDEX IF NOT EXISTS idx_sensores_cuartiles_id_sensor_calculado ON api.sensores_cuartiles (id_sensor, calculado_en DESC);

GRANT SELECT, INSERT ON api.sensores_cuartiles TO api_service;

-- El calculo de cuartiles consulta por sensor y rango de fechas; el indice unico empieza por id_senal.
CREATE INDEX IF NOT EXISTS idx_mediciones_sensor_fecha ON api.mediciones (id_sensor, fecha_medicion DESC);

-- Ultima medicion por senal y sensor. El indice uq_mediciones_senal_sensor_fecha la sirve.
CREATE OR REPLACE VIEW api.v_ultimas_mediciones AS
SELECT DISTINCT ON (m.id_senal, m.id_sensor)
  m.id_senal,
  m.id_sensor,
  s.clave_medicion,
  s.nombre AS nombre_sensor,
  u.nombre AS unidad,
  m.valor,
  m.fecha_medicion
FROM api.mediciones m
JOIN api.sensores s ON s.id_sensor = m.id_sensor AND s.deleted_at IS NULL
LEFT JOIN api.unidades_medida u ON u.id_unidad_medida = s.id_unidad_medida
ORDER BY m.id_senal, m.id_sensor, m.fecha_medicion DESC;

GRANT SELECT ON api.v_ultimas_mediciones TO api_service;

-- Recrea rl_soft_delete en todas las tablas api con deleted_at (mismo bloque que 20261209120000).
-- Debe ir al final: senales y sensores reciben columnas nuevas y las reglas con RETURNING * fijan las columnas.
DO $$
DECLARE
  tabla record;
  pk text;
BEGIN
  FOR tabla IN
    SELECT c.table_name
    FROM information_schema.columns c
    JOIN information_schema.tables t
      ON t.table_schema = c.table_schema AND t.table_name = c.table_name
    WHERE c.table_schema = 'api'
      AND c.column_name = 'deleted_at'
      AND t.table_type = 'BASE TABLE'
  LOOP
    SELECT a.attname INTO pk
    FROM pg_index i
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY (i.indkey)
    WHERE i.indrelid = format('api.%I', tabla.table_name)::regclass
      AND i.indisprimary;

    EXECUTE format('DROP RULE IF EXISTS rl_soft_delete ON api.%I', tabla.table_name);
    EXECUTE format(
      'CREATE RULE rl_soft_delete AS ON DELETE TO api.%1$I DO INSTEAD UPDATE api.%1$I SET deleted_at = now() WHERE %2$I = old.%2$I RETURNING *',
      tabla.table_name,
      pk
    );
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
