-- ─────────────────────────────────────────────────────────────────────────────
-- Adds a per-node "careers" list so lenses can filter by career track,
-- not by school. A node may belong to multiple careers.
-- Careers used: cs, ingenieria, finanzas, datos, medicina, administracion.
-- Run this once in the Supabase SQL editor.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE nodes ADD COLUMN IF NOT EXISTS careers text[] DEFAULT '{}';

-- ── Matemáticas ─────────────────────────────────────────────────────────────
UPDATE nodes SET careers = '{datos,administracion}'               WHERE id = 'algebra';
UPDATE nodes SET careers = '{datos,medicina,administracion}'      WHERE id = 'calc1';
UPDATE nodes SET careers = '{datos,medicina}'                     WHERE id = 'calc2';
UPDATE nodes SET careers = '{datos}'                              WHERE id = 'calc3';
UPDATE nodes SET careers = '{datos}'                              WHERE id = 'linalg';
UPDATE nodes SET careers = '{datos,medicina,administracion}'      WHERE id = 'stats';
UPDATE nodes SET careers = '{datos,medicina}'                     WHERE id = 'prob';
UPDATE nodes SET careers = '{datos}'                              WHERE id = 'diffeq';

-- ── Computación (add cs to all) ─────────────────────────────────────────────
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'intro-prog';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'logic';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'data-str';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'algo';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'databases';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'ml';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'deep';
UPDATE nodes SET careers = '{cs}'       WHERE id = 'webdev';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'data-viz';
UPDATE nodes SET careers = '{cs,datos}' WHERE id = 'mlops';

-- ── Ingeniería (add ingenieria to all) ──────────────────────────────────────
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'physics1';
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'physics2';
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'circuits';
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'signals';
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'comp-arch';
UPDATE nodes SET careers = '{ingenieria}' WHERE id = 'robotics';

-- ── Negocios (add finanzas to biz + keep administracion) ────────────────────
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'micro';
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'macro';
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'accounting';
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'marketing';
UPDATE nodes SET careers = '{administracion}'                WHERE id = 'hrm';
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'fin-corp';
UPDATE nodes SET careers = '{administracion,finanzas}'       WHERE id = 'strategy';
UPDATE nodes SET careers = '{administracion}'                WHERE id = 'operations';
UPDATE nodes SET careers = '{administracion,finanzas,datos}' WHERE id = 'quant';

-- ── Salud ───────────────────────────────────────────────────────────────────
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'bio';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'anatomy';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'biochem';
UPDATE nodes SET careers = '{medicina,datos}' WHERE id = 'biostats';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'pharma';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'physiology';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'genetics';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'neuro';
UPDATE nodes SET careers = '{medicina}'       WHERE id = 'pathology';

-- ── Humanidades ─────────────────────────────────────────────────────────────
UPDATE nodes SET careers = '{}'                        WHERE id = 'philo';
UPDATE nodes SET careers = '{medicina,administracion}' WHERE id = 'ethics';
UPDATE nodes SET careers = '{}'                        WHERE id = 'linguistics';
UPDATE nodes SET careers = '{}'                        WHERE id = 'history';
