-- NODUS: estructura de las cinco tablas de datos (PostgreSQL 16). Sin datos ni claves.
-- Es la estructura cargada en la base local; sale del codigo de main b3c6cf5, no de una lectura de Supabase.
-- node_edges usa from_node/to_node, que es lo que lee la web (scripts/seed.ts no sirve con esta estructura).
-- La web lee nodes y node_edges sin ORDER BY: los datos se cargan en el orden de la copia.
-- Sin las reglas de fila de Supabase: quien lea nodes debe filtrar estado = 'published'.
-- La web entra con un usuario aparte que solo tiene SELECT en estas tablas.

CREATE TABLE nodes (
  id          text PRIMARY KEY,
  label       text NOT NULL,
  description text NOT NULL,
  school      text NOT NULL,
  ring        int  NOT NULL,
  angle       int  NOT NULL,
  difficulty  int,
  estado      text NOT NULL,
  careers     text[] DEFAULT '{}'
);

CREATE TABLE node_edges (
  from_node text NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  to_node   text NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  PRIMARY KEY (from_node, to_node)
);

CREATE TABLE node_content (
  node_id         text PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  summary         text NOT NULL,
  concepts        jsonb NOT NULL DEFAULT '[]',
  why             text NOT NULL,
  example         text NOT NULL,
  difficulty_note text NOT NULL
);

CREATE TABLE paths (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  description text,
  lens_id     text,
  hours       int DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE path_nodes (
  path_id  text NOT NULL REFERENCES paths(id) ON DELETE CASCADE,
  node_id  text NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  orden    int  NOT NULL,
  opcional bool NOT NULL DEFAULT false,
  PRIMARY KEY (path_id, node_id)
);

CREATE INDEX path_nodes_path_orden_idx ON path_nodes (path_id, orden);
