-- Aşama A: herkese açık makine kataloğu + makineye özel teklif talebi
BEGIN;
ALTER TABLE machines
  ADD COLUMN title        text CHECK (char_length(title) <= 120),
  ADD COLUMN description  text CHECK (char_length(description) <= 4000),
  ADD COLUMN district     text NOT NULL DEFAULT 'Didim',
  ADD COLUMN neighborhood text,
  ADD COLUMN public_listing boolean NOT NULL DEFAULT true,
  ADD COLUMN updated_at   timestamptz NOT NULL DEFAULT now();

ALTER TABLE companies ADD COLUMN about text CHECK (char_length(about) <= 2000);

-- Makine sayfasından açılan talep: hedef makine/firma; broadcast=false ise yalnız o firma görür
ALTER TABLE requests
  ADD COLUMN target_machine_id bigint REFERENCES machines(id),
  ADD COLUMN target_company_id bigint REFERENCES companies(id),
  ADD COLUMN broadcast boolean NOT NULL DEFAULT true,
  ADD CONSTRAINT target_consistency CHECK (broadcast OR target_company_id IS NOT NULL);

CREATE INDEX machines_catalog_idx ON machines (category_id, district) WHERE active AND public_listing;
CREATE INDEX requests_target_idx ON requests (target_company_id) WHERE target_company_id IS NOT NULL;

-- Kategori sayfaları için URL dostu kısa adlar zaten var (machine_categories.slug)
COMMIT;
