-- Migracion: monitoreo_sensores_mediciones
-- Sensores de monitoreo: catalogos de categoria y unidad, sensores, enlace sensor-senal,
-- mediciones (sin soft delete) y columnas de severidad y sensor en fallas.

CREATE TABLE IF NOT EXISTS api.categorias_sensor (
  id_categoria_sensor uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  nombre varchar(100),
  created_at timestamp with time zone DEFAULT now(),
  created_by text,
  updated_at timestamp with time zone DEFAULT now(),
  updated_by text,
  deleted_at timestamp with time zone,
  deleted_by text
);

CREATE TABLE IF NOT EXISTS api.unidades_medida (
  id_unidad_medida uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  nombre varchar(100),
  created_at timestamp with time zone DEFAULT now(),
  created_by text,
  updated_at timestamp with time zone DEFAULT now(),
  updated_by text,
  deleted_at timestamp with time zone,
  deleted_by text
);

CREATE TABLE IF NOT EXISTS api.sensores (
  id_sensor uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre varchar(100) NOT NULL,
  clave_medicion varchar(50) NOT NULL,
  id_categoria_sensor uuid REFERENCES api.categorias_sensor (id_categoria_sensor),
  id_unidad_medida uuid REFERENCES api.unidades_medida (id_unidad_medida),
  limite_inferior double precision,
  limite_superior double precision,
  created_at timestamp with time zone DEFAULT now(),
  created_by text,
  updated_at timestamp with time zone DEFAULT now(),
  updated_by text,
  deleted_at timestamp with time zone,
  deleted_by text,
  CONSTRAINT ck_sensores_limites CHECK (limite_inferior IS NULL OR limite_superior IS NULL OR limite_inferior <= limite_superior)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_sensores_nombre ON api.sensores (lower(nombre)) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_sensores_clave_medicion ON api.sensores (clave_medicion) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_sensores_id_categoria_sensor ON api.sensores (id_categoria_sensor);
CREATE INDEX IF NOT EXISTS idx_sensores_id_unidad_medida ON api.sensores (id_unidad_medida);

CREATE TABLE IF NOT EXISTS api.senal_sensor (
  id_senal_sensor uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  id_senal uuid NOT NULL REFERENCES api.senales (id_senal),
  id_sensor uuid NOT NULL REFERENCES api.sensores (id_sensor),
  created_at timestamp with time zone DEFAULT now(),
  created_by text,
  updated_at timestamp with time zone DEFAULT now(),
  updated_by text,
  deleted_at timestamp with time zone,
  deleted_by text
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_senal_sensor_activo ON api.senal_sensor (id_senal, id_sensor) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_senal_sensor_id_sensor ON api.senal_sensor (id_sensor);

-- Sin auditoria ni soft delete: volumen alto, los reintentos se absorben con el indice unico.
CREATE TABLE IF NOT EXISTS api.mediciones (
  id_medicion uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  id_senal uuid NOT NULL REFERENCES api.senales (id_senal),
  id_sensor uuid NOT NULL REFERENCES api.sensores (id_sensor),
  valor text,
  fecha_medicion timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_mediciones_senal_sensor_fecha ON api.mediciones (id_senal, id_sensor, fecha_medicion DESC);

ALTER TABLE api.fallas ADD COLUMN IF NOT EXISTS severidad varchar(20);
ALTER TABLE api.fallas DROP CONSTRAINT IF EXISTS ck_fallas_severidad;
ALTER TABLE api.fallas ADD CONSTRAINT ck_fallas_severidad CHECK (severidad IS NULL OR severidad IN ('informativa', 'media', 'alta'));
ALTER TABLE api.fallas ADD COLUMN IF NOT EXISTS id_sensor uuid REFERENCES api.sensores (id_sensor);
CREATE INDEX IF NOT EXISTS idx_fallas_id_sensor ON api.fallas (id_sensor);

-- Una falla automatica abierta por senal, tipo y sensor (sin sensor usa el UUID nulo).
CREATE UNIQUE INDEX IF NOT EXISTS uq_fallas_monitoreo_abierta
  ON api.fallas (id_senal, id_tipo_falla, COALESCE(id_sensor, '00000000-0000-0000-0000-000000000000'::uuid))
  WHERE fecha_restablecer IS NULL AND deleted_at IS NULL AND reporto = 'Monitoreo';

-- Catalogos: grants, auditoria y guarda de baja. La regla rl_soft_delete va al final.
DO $$
DECLARE
  _catalogo text;
BEGIN
  FOREACH _catalogo IN ARRAY ARRAY['categorias_sensor', 'unidades_medida']
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON api.%I TO api_service', _catalogo);

    EXECUTE format('DROP TRIGGER IF EXISTS trg_set_audit_fields ON api.%I', _catalogo);
    EXECUTE format('CREATE TRIGGER trg_set_audit_fields BEFORE INSERT OR UPDATE ON api.%I FOR EACH ROW EXECUTE FUNCTION api.set_audit_fields()', _catalogo);

    EXECUTE format('DROP TRIGGER IF EXISTS trg_prevent_delete_if_referenced ON api.%I', _catalogo);
    EXECUTE format('CREATE TRIGGER trg_prevent_delete_if_referenced BEFORE UPDATE ON api.%I FOR EACH ROW EXECUTE FUNCTION api.prevent_delete_if_referenced()', _catalogo);
  END LOOP;
END
$$;

-- Tablas operativas: grants, auditoria y trg_log_changes (como flota_personal).
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON api.sensores, api.senal_sensor TO api_service;

DO $$
DECLARE
  _tabla text;
  _pk text;
BEGIN
  FOR _tabla, _pk IN
    SELECT * FROM (VALUES
      ('sensores', 'id_sensor'),
      ('senal_sensor', 'id_senal_sensor')
    ) AS t(tabla, pk)
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_set_audit_fields ON api.%I', _tabla);
    EXECUTE format('CREATE TRIGGER trg_set_audit_fields BEFORE INSERT OR UPDATE ON api.%I FOR EACH ROW EXECUTE FUNCTION api.set_audit_fields()', _tabla);

    EXECUTE format('DROP TRIGGER IF EXISTS trg_log_changes ON api.%I', _tabla);
    EXECUTE format('CREATE TRIGGER trg_log_changes AFTER INSERT OR UPDATE ON api.%I FOR EACH ROW EXECUTE FUNCTION api.log_changes(%L)', _tabla, _pk);
  END LOOP;
END
$$;

-- Mediciones: el modulo escribe por la conexion directa; PostgREST solo lee.
GRANT SELECT, INSERT ON api.mediciones TO api_service;

-- Semillas. Solo el nombre 'Booleano' es significativo: el detector lo usa.
INSERT INTO api.origenes_falla (nombre)
SELECT v.nombre FROM (VALUES ('Monitoreo')) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.origenes_falla o WHERE o.nombre = v.nombre);

INSERT INTO api.tipos_falla (nombre)
SELECT v.nombre FROM (VALUES
  ('Valor bajo el limite'),
  ('Valor sobre el limite'),
  ('Luz incorrecta para el horario'),
  ('Fuera de posicion'),
  ('Sensor sin dato'),
  ('Perdida total de datos'),
  ('Sin reporte del sensor')
) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.tipos_falla t WHERE t.nombre = v.nombre);

INSERT INTO api.categorias_sensor (nombre)
SELECT v.nombre FROM (VALUES ('Ambiental'), ('Energia'), ('Iluminacion'), ('Posicion')) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.categorias_sensor c WHERE c.nombre = v.nombre);

INSERT INTO api.unidades_medida (nombre)
SELECT v.nombre FROM (VALUES ('Booleano'), ('Grados Celsius'), ('Porcentaje'), ('Voltio'), ('Amperio'), ('Metro')) AS v(nombre)
WHERE NOT EXISTS (SELECT 1 FROM api.unidades_medida u WHERE u.nombre = v.nombre);

-- Recrea rl_soft_delete en todas las tablas api con deleted_at (mismo bloque que 20261016173527).
-- Debe ir al final: fallas recibe columnas nuevas y las reglas con RETURNING * fijan las columnas.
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
