-- OLYERAS MVP veritabanı şeması (PostgreSQL 16)
-- Kapsam: tarladan şişeye izlenebilirlik + şef/B2B numune ve sipariş akışı.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ===== 1. ÜRETİM VE İZLENEBİLİRLİK =====
CREATE TABLE olive_variety (
  id          serial PRIMARY KEY,
  name        text NOT NULL UNIQUE,          -- Memecik, Ayvalık (Edremit), Gemlik, Domat, Uslu...
  notes       text
);

CREATE TABLE parcel (
  id              serial PRIMARY KEY,
  code            text NOT NULL UNIQUE,      -- örn. AYD-KOC-01
  name            text,
  province        text NOT NULL,
  district        text,
  latitude        numeric(9,6),
  longitude       numeric(9,6),
  altitude_m      integer,
  area_da         numeric(10,2) CHECK (area_da > 0),
  soil_type       text,
  irrigation      text CHECK (irrigation IN ('kuru','damla','diger')),
  avg_tree_age_y  integer CHECK (avg_tree_age_y >= 0),
  organic_cert    boolean NOT NULL DEFAULT false,
  owner_name      text
);

CREATE TABLE parcel_variety (
  parcel_id   int REFERENCES parcel(id) ON DELETE CASCADE,
  variety_id  int REFERENCES olive_variety(id),
  tree_count  int CHECK (tree_count >= 0),
  PRIMARY KEY (parcel_id, variety_id)
);

-- Tarla operasyonları: budama, gübreleme, ilaçlama (kalıntı riski için zorunlu kayıt)
CREATE TABLE field_operation (
  id            bigserial PRIMARY KEY,
  parcel_id     int NOT NULL REFERENCES parcel(id),
  op_date       date NOT NULL,
  op_type       text NOT NULL CHECK (op_type IN ('budama','gubreleme','ilaclama','sulama','toprak_analizi','diger')),
  product_name  text,
  active_subst  text,
  dose          text,
  phi_days      int,          -- hasat öncesi bekleme süresi
  notes         text
);

CREATE TABLE harvest_lot (
  id               bigserial PRIMARY KEY,
  code             text NOT NULL UNIQUE,     -- H-2026-001
  parcel_id        int NOT NULL REFERENCES parcel(id),
  variety_id       int NOT NULL REFERENCES olive_variety(id),
  harvest_start    timestamptz NOT NULL,
  harvest_end      timestamptz,
  method           text NOT NULL CHECK (method IN ('el','tirmik','sarsici','makine')),
  maturity_index   numeric(3,1) CHECK (maturity_index BETWEEN 0 AND 7),
  container_type   text CHECK (container_type IN ('kasa','cuval','dokme')),
  olive_kg         numeric(10,1) NOT NULL CHECK (olive_kg > 0),
  CHECK (harvest_end IS NULL OR harvest_end >= harvest_start)
);

CREATE TABLE mill (
  id         serial PRIMARY KEY,
  name       text NOT NULL,
  province   text,
  system     text CHECK (system IN ('2_faz','3_faz','diger')),
  own        boolean NOT NULL DEFAULT false
);

CREATE TABLE processing_run (
  id                 bigserial PRIMARY KEY,
  code               text NOT NULL UNIQUE,   -- P-2026-001
  mill_id            int NOT NULL REFERENCES mill(id),
  started_at         timestamptz NOT NULL,
  crusher_type       text,                    -- çekiçli / diskli
  malax_temp_c       numeric(4,1) CHECK (malax_temp_c BETWEEN 0 AND 60),
  malax_minutes      int CHECK (malax_minutes > 0),
  inert_gas          boolean NOT NULL DEFAULT false,
  filtered           boolean,
  oil_kg             numeric(10,1) CHECK (oil_kg > 0),
  notes              text
);

-- Birden fazla hasat partisi bir sıkıma girebilir (harman) -> M:N
CREATE TABLE processing_input (
  processing_run_id bigint REFERENCES processing_run(id) ON DELETE CASCADE,
  harvest_lot_id    bigint REFERENCES harvest_lot(id),
  olive_kg          numeric(10,1) NOT NULL CHECK (olive_kg > 0),
  PRIMARY KEY (processing_run_id, harvest_lot_id)
);

CREATE TABLE storage_tank (
  id         serial PRIMARY KEY,
  code       text NOT NULL UNIQUE,
  material   text NOT NULL DEFAULT 'paslanmaz_celik',
  capacity_l int CHECK (capacity_l > 0),
  inert_gas  boolean NOT NULL DEFAULT true,
  temp_controlled boolean NOT NULL DEFAULT false
);

CREATE TABLE tank_fill (
  id                bigserial PRIMARY KEY,
  tank_id           int NOT NULL REFERENCES storage_tank(id),
  processing_run_id bigint NOT NULL REFERENCES processing_run(id),
  filled_at         timestamptz NOT NULL,
  liters            numeric(10,1) NOT NULL CHECK (liters > 0)
);

-- ===== 2. ÜRÜN VE DOLUM =====
CREATE TABLE product (
  id            serial PRIMARY KEY,
  sku           text NOT NULL UNIQUE,
  line          text NOT NULL,              -- ürün mimarisi kararına göre (örn. CORE / EARLY HARVEST / PRIVE)
  name          text NOT NULL,
  volume_ml     int NOT NULL CHECK (volume_ml > 0),
  pack_type     text NOT NULL,              -- cam_koyu, teneke, bag_in_box
  channel       text NOT NULL CHECK (channel IN ('b2c','b2b','both')),
  active        boolean NOT NULL DEFAULT true
);

CREATE TABLE bottling_lot (
  id            bigserial PRIMARY KEY,
  lot_code      text NOT NULL UNIQUE,       -- etikette basılan lot no
  product_id    int NOT NULL REFERENCES product(id),
  tank_id       int NOT NULL REFERENCES storage_tank(id),
  bottled_at    date NOT NULL,
  best_before   date NOT NULL,
  units         int NOT NULL CHECK (units > 0),
  harvest_year  text,                        -- örn. 2026/27
  qr_token      text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(9),'hex'),
  public        boolean NOT NULL DEFAULT false,  -- QR sayfası ancak analiz onayıyla açılır
  CHECK (best_before > bottled_at)
);

-- ===== 3. KALİTE / LABORATUVAR =====
CREATE TABLE lab (
  id          serial PRIMARY KEY,
  name        text NOT NULL,
  accreditation text,                        -- TÜRKAK / IOC tanınırlığı vb. (doğrulanarak girilir)
  ioc_recognized boolean
);

-- Analiz; işlem (tank) ya da dolum partisi seviyesinde
CREATE TABLE lab_analysis (
  id                 bigserial PRIMARY KEY,
  lab_id             int NOT NULL REFERENCES lab(id),
  report_no          text,
  sampled_at         date NOT NULL,
  processing_run_id  bigint REFERENCES processing_run(id),
  bottling_lot_id    bigint REFERENCES bottling_lot(id),
  ffa_pct            numeric(4,2) CHECK (ffa_pct >= 0),   -- serbest yağ asitliği (% oleik)
  peroxide_meq       numeric(5,2) CHECK (peroxide_meq >= 0),
  k232               numeric(5,3),
  k268               numeric(5,3),
  delta_k            numeric(5,3),
  polyphenols_mgkg   int CHECK (polyphenols_mgkg >= 0),
  pesticide_pass     boolean,
  report_url         text,
  CHECK (processing_run_id IS NOT NULL OR bottling_lot_id IS NOT NULL)
);

CREATE TABLE sensory_panel (
  id                 bigserial PRIMARY KEY,
  lab_analysis_id    bigint NOT NULL REFERENCES lab_analysis(id) ON DELETE CASCADE,
  median_fruity      numeric(3,1) CHECK (median_fruity BETWEEN 0 AND 10),
  median_bitter      numeric(3,1) CHECK (median_bitter BETWEEN 0 AND 10),
  median_pungent     numeric(3,1) CHECK (median_pungent BETWEEN 0 AND 10),
  median_defect      numeric(3,1) CHECK (median_defect BETWEEN 0 AND 10),
  fruity_type        text CHECK (fruity_type IN ('yesil','olgun')),
  descriptors        text[],
  category_result    text CHECK (category_result IN ('naturel_sizma','naturel','lampant'))
);

-- ===== 4. B2B / ŞEF CRM (KVKK/GDPR uyumlu) =====
CREATE TABLE account (
  id            bigserial PRIMARY KEY,
  name          text NOT NULL,
  type          text NOT NULL CHECK (type IN ('restoran','otel','gurme_magaza','distributor','ithalatci','diger')),
  country       char(2) NOT NULL,
  city          text,
  michelin_stars smallint CHECK (michelin_stars BETWEEN 0 AND 3),
  source        text,                        -- kayıt nereden geldi (kamuya açık kaynak / fuar / talep formu)
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contact (
  id               bigserial PRIMARY KEY,
  account_id       bigint NOT NULL REFERENCES account(id) ON DELETE CASCADE,
  full_name        text NOT NULL,
  role             text,
  email            text,
  phone            text,
  lawful_basis     text NOT NULL CHECK (lawful_basis IN ('acik_riza','mesru_menfaat','sozlesme')),
  consent_at       timestamptz,
  marketing_opt_in boolean NOT NULL DEFAULT false,
  erase_after      date,                       -- saklama süresi sonu
  CHECK (lawful_basis <> 'acik_riza' OR consent_at IS NOT NULL)
);

CREATE TABLE sample_request (
  id            bigserial PRIMARY KEY,
  account_id    bigint NOT NULL REFERENCES account(id),
  contact_id    bigint REFERENCES contact(id),
  status        text NOT NULL DEFAULT 'talep'
                CHECK (status IN ('talep','onaylandi','gonderildi','teslim','geri_bildirim','kapandi','reddedildi')),
  requested_at  timestamptz NOT NULL DEFAULT now(),
  shipped_at    timestamptz,
  tracking_no   text,
  ship_cost_try numeric(10,2)
);

CREATE TABLE sample_item (
  sample_request_id bigint REFERENCES sample_request(id) ON DELETE CASCADE,
  bottling_lot_id   bigint REFERENCES bottling_lot(id),
  qty               int NOT NULL DEFAULT 1 CHECK (qty > 0),
  PRIMARY KEY (sample_request_id, bottling_lot_id)
);

CREATE TABLE tasting_feedback (
  id                bigserial PRIMARY KEY,
  sample_request_id bigint NOT NULL REFERENCES sample_request(id),
  bottling_lot_id   bigint NOT NULL REFERENCES bottling_lot(id),
  score_overall     smallint CHECK (score_overall BETWEEN 1 AND 10),
  intended_use      text[],                   -- cig, bitiris, pisirme, tatli, ekmek_servisi
  pairing_notes     text,
  would_buy         boolean,
  target_price_eur_l numeric(8,2),
  quote_permission  boolean NOT NULL DEFAULT false, -- referans olarak alıntı izni
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- ===== 5. FİYAT VE SİPARİŞ =====
CREATE TABLE price_list (
  id          serial PRIMARY KEY,
  product_id  int NOT NULL REFERENCES product(id),
  tier        text NOT NULL CHECK (tier IN ('ex_works','distributor','horeca','retail')),
  currency    char(3) NOT NULL CHECK (currency IN ('TRY','EUR','USD','GBP','AED')),
  unit_price  numeric(10,2) NOT NULL CHECK (unit_price > 0),
  moq_units   int NOT NULL DEFAULT 1 CHECK (moq_units > 0),
  valid_from  date NOT NULL,
  valid_to    date,
  UNIQUE (product_id, tier, currency, valid_from)
);

CREATE TABLE sales_order (
  id           bigserial PRIMARY KEY,
  account_id   bigint NOT NULL REFERENCES account(id),
  status       text NOT NULL DEFAULT 'taslak'
               CHECK (status IN ('taslak','onaylandi','hazirlaniyor','sevk','teslim','iptal')),
  currency     char(3) NOT NULL,
  incoterm     text CHECK (incoterm IN ('EXW','FCA','FOB','CIF','DAP','DDP')),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_line (
  id              bigserial PRIMARY KEY,
  order_id        bigint NOT NULL REFERENCES sales_order(id) ON DELETE CASCADE,
  product_id      int NOT NULL REFERENCES product(id),
  bottling_lot_id bigint REFERENCES bottling_lot(id),  -- sevkte atanır -> geri çağırma için şart
  qty             int NOT NULL CHECK (qty > 0),
  unit_price      numeric(10,2) NOT NULL CHECK (unit_price >= 0)
);

-- ===== 6. DENETİM İZİ =====
CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  actor       text NOT NULL,
  entity      text NOT NULL,
  entity_id   text NOT NULL,
  action      text NOT NULL,
  diff        jsonb
);

CREATE INDEX ON harvest_lot (parcel_id);
CREATE INDEX ON bottling_lot (tank_id);
CREATE INDEX ON order_line (bottling_lot_id);
CREATE INDEX ON sample_request (status);
CREATE INDEX ON lab_analysis (bottling_lot_id);

-- ===== 7. İZLENEBİLİRLİK GÖRÜNÜMLERİ =====
-- Şişe (lot) -> tank -> sıkım -> hasat -> parsel (geriye izleme). QR sayfasının veri kaynağı.
CREATE VIEW v_lot_trace AS
SELECT DISTINCT
  b.lot_code, b.qr_token, b.public, p.sku, p.name AS product_name,
  b.bottled_at, b.best_before, b.harvest_year,
  t.code AS tank_code, pr.code AS processing_code, pr.started_at AS milled_at,
  pr.malax_temp_c, pr.malax_minutes, m.name AS mill_name,
  h.code AS harvest_code, h.harvest_start, h.method AS harvest_method,
  v.name AS variety, pa.code AS parcel_code, pa.province, pa.district,
  round(extract(epoch FROM (pr.started_at - h.harvest_start))/3600.0, 1) AS hours_harvest_to_mill
FROM bottling_lot b
JOIN product p          ON p.id = b.product_id
JOIN storage_tank t     ON t.id = b.tank_id
JOIN tank_fill tf       ON tf.tank_id = t.id AND tf.filled_at <= b.bottled_at
JOIN processing_run pr  ON pr.id = tf.processing_run_id
JOIN mill m             ON m.id = pr.mill_id
JOIN processing_input pi ON pi.processing_run_id = pr.id
JOIN harvest_lot h      ON h.id = pi.harvest_lot_id
JOIN olive_variety v    ON v.id = h.variety_id
JOIN parcel pa          ON pa.id = h.parcel_id;

-- Geri çağırma: bir hasat/sıkım partisinden hangi müşterilere hangi lot gitti (ileriye izleme)
CREATE VIEW v_recall AS
SELECT DISTINCT h.code AS harvest_code, pr.code AS processing_code, b.lot_code,
       a.name AS account, a.country, so.id AS order_id, ol.qty
FROM order_line ol
JOIN sales_order so     ON so.id = ol.order_id
JOIN account a          ON a.id = so.account_id
JOIN bottling_lot b     ON b.id = ol.bottling_lot_id
JOIN tank_fill tf       ON tf.tank_id = b.tank_id AND tf.filled_at <= b.bottled_at
JOIN processing_run pr  ON pr.id = tf.processing_run_id
JOIN processing_input pi ON pi.processing_run_id = pr.id
JOIN harvest_lot h      ON h.id = pi.harvest_lot_id;

COMMIT;
