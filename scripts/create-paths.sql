-- ─────────────────────────────────────────────────────────────────────────────
-- NODUS — Rutas (carreras) + composición
-- Corre este archivo UNA VEZ en el SQL Editor de Supabase.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Catálogo de rutas ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS paths (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  description text,
  lens_id     text,                -- 'cs' | 'datos' | 'ingenieria' | 'finanzas'
  hours       int  DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);

-- 2. Nodos que componen cada ruta, en orden ──────────────────────────────────
CREATE TABLE IF NOT EXISTS path_nodes (
  path_id   text NOT NULL REFERENCES paths(id) ON DELETE CASCADE,
  node_id   text NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  orden     int  NOT NULL,
  opcional  bool NOT NULL DEFAULT false,
  PRIMARY KEY (path_id, node_id)
);

CREATE INDEX IF NOT EXISTS path_nodes_path_orden_idx
  ON path_nodes (path_id, orden);

-- 3. RLS: lectura pública (anon) ─────────────────────────────────────────────
ALTER TABLE paths      ENABLE ROW LEVEL SECURITY;
ALTER TABLE path_nodes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paths_select_public"      ON paths;
DROP POLICY IF EXISTS "path_nodes_select_public" ON path_nodes;

CREATE POLICY "paths_select_public"      ON paths      FOR SELECT USING (true);
CREATE POLICY "path_nodes_select_public" ON path_nodes FOR SELECT USING (true);

-- 4. Seed del catálogo ───────────────────────────────────────────────────────
INSERT INTO paths (id, name, description, lens_id, hours) VALUES
  ('ing-computacion',
   'Ingeniería en Computación',
   'Fundamentos de programación, algoritmos y sistemas para diseñar software.',
   'cs', 480),
  ('ciencia-datos',
   'Ciencia de Datos',
   'Matemática, estadística y ML para extraer conocimiento de datos.',
   'datos', 520),
  ('admin-empresas',
   'Administración de Empresas',
   'Economía, finanzas y gestión para dirigir organizaciones.',
   'finanzas', 400),
  ('medicina-general',
   'Medicina General',
   'Bases biomédicas, fisiología y clínica para práctica médica general.',
   'ingenieria', 640)
ON CONFLICT (id) DO UPDATE SET
  name        = EXCLUDED.name,
  description = EXCLUDED.description,
  lens_id     = EXCLUDED.lens_id,
  hours       = EXCLUDED.hours;

-- 5. Seed de composición ─────────────────────────────────────────────────────
-- Limpio primero para permitir re-ejecutar el script.
DELETE FROM path_nodes WHERE path_id IN
  ('ing-computacion','ciencia-datos','admin-empresas','medicina-general');

-- Ing. en Computación
INSERT INTO path_nodes (path_id, node_id, orden) VALUES
  ('ing-computacion', 'intro-prog',  1),
  ('ing-computacion', 'algebra',     2),
  ('ing-computacion', 'logic',       3),
  ('ing-computacion', 'data-str',    4),
  ('ing-computacion', 'calc1',       5),
  ('ing-computacion', 'algo',        6),
  ('ing-computacion', 'databases',   7),
  ('ing-computacion', 'comp-arch',   8),
  ('ing-computacion', 'webdev',      9),
  ('ing-computacion', 'linalg',     10),
  ('ing-computacion', 'prob',       11),
  ('ing-computacion', 'ml',         12),
  ('ing-computacion', 'deep',       13),
  ('ing-computacion', 'mlops',      14);

-- Ciencia de Datos
INSERT INTO path_nodes (path_id, node_id, orden) VALUES
  ('ciencia-datos', 'algebra',     1),
  ('ciencia-datos', 'calc1',       2),
  ('ciencia-datos', 'intro-prog',  3),
  ('ciencia-datos', 'linalg',      4),
  ('ciencia-datos', 'stats',       5),
  ('ciencia-datos', 'data-str',    6),
  ('ciencia-datos', 'calc2',       7),
  ('ciencia-datos', 'prob',        8),
  ('ciencia-datos', 'algo',        9),
  ('ciencia-datos', 'databases',  10),
  ('ciencia-datos', 'calc3',      11),
  ('ciencia-datos', 'ml',         12),
  ('ciencia-datos', 'data-viz',   13),
  ('ciencia-datos', 'deep',       14),
  ('ciencia-datos', 'mlops',      15);

-- Administración de Empresas
INSERT INTO path_nodes (path_id, node_id, orden) VALUES
  ('admin-empresas', 'micro',      1),
  ('admin-empresas', 'macro',      2),
  ('admin-empresas', 'accounting', 3),
  ('admin-empresas', 'marketing',  4),
  ('admin-empresas', 'stats',      5),
  ('admin-empresas', 'hrm',        6),
  ('admin-empresas', 'operations', 7),
  ('admin-empresas', 'fin-corp',   8),
  ('admin-empresas', 'strategy',   9),
  ('admin-empresas', 'ethics',    10);

-- Medicina General
INSERT INTO path_nodes (path_id, node_id, orden) VALUES
  ('medicina-general', 'bio',        1),
  ('medicina-general', 'anatomy',    2),
  ('medicina-general', 'biochem',    3),
  ('medicina-general', 'physiology', 4),
  ('medicina-general', 'genetics',   5),
  ('medicina-general', 'pharma',     6),
  ('medicina-general', 'pathology',  7),
  ('medicina-general', 'biostats',   8),
  ('medicina-general', 'neuro',      9),
  ('medicina-general', 'ethics',    10);
