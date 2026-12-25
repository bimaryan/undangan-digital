-- Tabel harga per tema undangan (dinamis dari panel admin, menggantikan harga hardcode)
CREATE TABLE IF NOT EXISTS harga_tema (
  tema_id VARCHAR(100) PRIMARY KEY,
  nominal INTEGER NOT NULL CHECK (nominal > 0),
  label_prefix VARCHAR(40) NOT NULL DEFAULT 'Mulai',
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);
