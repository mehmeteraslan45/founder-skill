-- OLYERAS AI - çekirdek şema (PostgreSQL 16). Para: *_kurus BIGINT (kayan nokta YOK).
BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ===== Kimlik ve firmalar =====
CREATE TABLE users (
  id            bigserial PRIMARY KEY,
  email         text NOT NULL UNIQUE CHECK (email = lower(email)),
  phone         text,
  full_name     text NOT NULL,
  password_hash text NOT NULL,                 -- scrypt
  totp_secret   text,                          -- 2FA (şifreli saklanır, Aşama 2)
  is_admin      boolean NOT NULL DEFAULT false,
  kvkk_ack_at   timestamptz NOT NULL,          -- aydınlatma metni okundu
  marketing_opt_in boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash  text PRIMARY KEY,                -- çerezdeki token'ın SHA-256'sı
  user_id     bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE companies (
  id           bigserial PRIMARY KEY,
  legal_name   text NOT NULL,
  tax_no       text UNIQUE,                    -- VKN/TCKN
  kind         text NOT NULL CHECK (kind IN ('musteri','tedarikci','her_ikisi')),
  sector       text CHECK (sector IN ('insaat','hafriyat','nakliye','malzeme','taseron','otel','diger')),
  city         text NOT NULL DEFAULT 'Aydın',
  district     text NOT NULL DEFAULT 'Didim',
  verified_at  timestamptz,                    -- belge kontrolü (insan)
  commission_bps int NOT NULL DEFAULT 500 CHECK (commission_bps BETWEEN 0 AND 3000), -- 500 = %5
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE company_members (               -- firma yetkilileri
  company_id bigint REFERENCES companies(id) ON DELETE CASCADE,
  user_id    bigint REFERENCES users(id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('sahip','yetkili','operasyon','muhasebe')),
  PRIMARY KEY (company_id, user_id)
);

CREATE TABLE locations (
  id        bigserial PRIMARY KEY,
  label     text NOT NULL,
  city      text NOT NULL,
  district  text NOT NULL,
  neighborhood text,
  lat       numeric(9,6),
  lng       numeric(9,6)
);

-- ===== Makineler =====
CREATE TABLE machine_categories (
  id        serial PRIMARY KEY,
  slug      text NOT NULL UNIQUE,              -- ekskavator, mini_ekskavator, beko_loder, kamyon, lowbed, vinc...
  name      text NOT NULL,
  parent_id int REFERENCES machine_categories(id),
  needs_operator_cert boolean NOT NULL DEFAULT true
);

CREATE TABLE machines (
  id             bigserial PRIMARY KEY,
  company_id     bigint NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  category_id    int NOT NULL REFERENCES machine_categories(id),
  brand          text, model text, year smallint CHECK (year BETWEEN 1970 AND 2100),
  plate_or_serial text,
  operating_weight_kg int CHECK (operating_weight_kg > 0),
  capacity_value numeric(10,2), capacity_unit text,  -- ör. 1.2 m3 kova, 20 ton
  specs          jsonb NOT NULL DEFAULT '{}'::jsonb,  -- teknik özellikler
  base_location_id bigint REFERENCES locations(id),
  with_operator  boolean NOT NULL DEFAULT true,
  -- Fiyat yalnız tedarikçinin girdiği değer; YZ fiyat üretmez.
  daily_rate_kurus bigint CHECK (daily_rate_kurus > 0),
  active         boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE operators (
  id          bigserial PRIMARY KEY,
  company_id  bigint NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  full_name   text NOT NULL,
  phone       text,
  categories  int[] NOT NULL DEFAULT '{}',
  cert_verified_at timestamptz,                -- MYK/operatör belgesi insan doğrulaması
  cert_expires_on  date
);

-- Müsaitlik: bakım/özel iş blokları. Rezervasyonlarla birlikte çakışma kontrolü.
CREATE TABLE availability_blocks (
  id         bigserial PRIMARY KEY,
  machine_id bigint NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
  period     tstzrange NOT NULL,
  reason     text NOT NULL CHECK (reason IN ('bakim','dis_is','diger')),
  EXCLUDE USING gist (machine_id WITH =, period WITH &&)
);

-- ===== Talepler ve teklifler =====
CREATE TABLE requests (
  id              bigserial PRIMARY KEY,
  customer_company_id bigint NOT NULL REFERENCES companies(id),
  created_by      bigint NOT NULL REFERENCES users(id),
  type            text NOT NULL CHECK (type IN ('kiralama','hafriyat','nakliye')),
  category_id     int REFERENCES machine_categories(id),
  location_id     bigint REFERENCES locations(id),
  location_text   text NOT NULL,
  start_date      date NOT NULL,
  duration_days   int CHECK (duration_days > 0),
  volume_m3       numeric(12,2) CHECK (volume_m3 > 0),       -- hafriyat
  dump_site_text  text,                                       -- döküm sahası
  with_operator   boolean NOT NULL DEFAULT true,
  description     text NOT NULL,
  raw_text        text,                                       -- müşterinin serbest metni
  ai_parsed       boolean NOT NULL DEFAULT false,
  status          text NOT NULL DEFAULT 'acik'
                  CHECK (status IN ('taslak','acik','teklif_toplaniyor','teklif_kabul','is_basladi','tamamlandi','iptal','uyusmazlik')),
  offer_deadline  timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE offers (
  id                 bigserial PRIMARY KEY,
  request_id         bigint NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  supplier_company_id bigint NOT NULL REFERENCES companies(id),
  machine_id         bigint REFERENCES machines(id),
  price_kurus        bigint NOT NULL CHECK (price_kurus > 0),   -- KDV hariç toplam
  vat_bps            int NOT NULL DEFAULT 2000 CHECK (vat_bps BETWEEN 0 AND 10000),
  includes_fuel      boolean NOT NULL DEFAULT false,
  includes_transport boolean NOT NULL DEFAULT false,
  available_from     date NOT NULL,
  lead_time_days     int NOT NULL DEFAULT 0 CHECK (lead_time_days >= 0),
  payment_term_days  int NOT NULL DEFAULT 0 CHECK (payment_term_days >= 0),
  note               text,
  status             text NOT NULL DEFAULT 'verildi' CHECK (status IN ('verildi','geri_cekildi','kabul','red')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, supplier_company_id, machine_id)
);
-- Bir talepte en fazla bir kabul edilmiş teklif
CREATE UNIQUE INDEX one_accepted_offer ON offers(request_id) WHERE status = 'kabul';

-- ===== Rezervasyon, iş emri, sözleşme =====
CREATE TABLE reservations (
  id          bigserial PRIMARY KEY,
  offer_id    bigint NOT NULL UNIQUE REFERENCES offers(id),
  machine_id  bigint NOT NULL REFERENCES machines(id),
  period      tstzrange NOT NULL,
  status      text NOT NULL DEFAULT 'onayli' CHECK (status IN ('onayli','aktif','tamamlandi','iptal')),
  -- ÇİFT REZERVASYON ENGELİ: aynı makine, çakışan aralık, iptal olmayan kayıt -> reddedilir
  EXCLUDE USING gist (machine_id WITH =, period WITH &&) WHERE (status IN ('onayli','aktif'))
);

CREATE TABLE work_orders (
  id             bigserial PRIMARY KEY,
  reservation_id bigint REFERENCES reservations(id),
  request_id     bigint NOT NULL REFERENCES requests(id),
  operator_id    bigint REFERENCES operators(id),
  status         text NOT NULL DEFAULT 'planlandi' CHECK (status IN ('planlandi','sahada','durduruldu','tamamlandi','iptal')),
  safety_check_by bigint REFERENCES users(id),  -- İSG/kaldırma kapasitesi: insan onayı
  safety_check_at timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contracts (
  id          bigserial PRIMARY KEY,
  request_id  bigint NOT NULL REFERENCES requests(id),
  offer_id    bigint REFERENCES offers(id),
  template    text NOT NULL,                    -- hizmet_saglayici_v1, kiralama_v1...
  version     text NOT NULL,
  accepted_by_customer_at timestamptz,
  accepted_by_supplier_at timestamptz,
  document_id bigint
);

CREATE TABLE work_logs (                       -- çalışma tutanakları (puantaj)
  id            bigserial PRIMARY KEY,
  work_order_id bigint NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  work_date     date NOT NULL,
  hours         numeric(5,2) NOT NULL CHECK (hours >= 0 AND hours <= 24),
  trips         int CHECK (trips >= 0),         -- kamyon sefer sayısı
  volume_m3     numeric(12,2),
  approved_by_customer bigint REFERENCES users(id),
  approved_at   timestamptz,
  UNIQUE (work_order_id, work_date)
);

CREATE TABLE progress_payments (               -- hakediş
  id            bigserial PRIMARY KEY,
  work_order_id bigint NOT NULL REFERENCES work_orders(id),
  period_start  date NOT NULL, period_end date NOT NULL CHECK (period_end >= period_start),
  amount_kurus  bigint NOT NULL CHECK (amount_kurus >= 0),
  status        text NOT NULL DEFAULT 'taslak' CHECK (status IN ('taslak','onaylandi','faturalandi','odendi','itiraz'))
);

-- ===== Finans =====
CREATE TABLE commissions (
  id            bigserial PRIMARY KEY,
  offer_id      bigint NOT NULL UNIQUE REFERENCES offers(id),
  base_kurus    bigint NOT NULL CHECK (base_kurus > 0),       -- KDV hariç iş bedeli
  rate_bps      int NOT NULL CHECK (rate_bps BETWEEN 0 AND 3000),
  amount_kurus  bigint NOT NULL CHECK (amount_kurus >= 0),    -- komisyon (KDV hariç)
  vat_kurus     bigint NOT NULL CHECK (vat_kurus >= 0),
  payer         text NOT NULL DEFAULT 'tedarikci' CHECK (payer IN ('tedarikci','musteri')),
  status        text NOT NULL DEFAULT 'tahakkuk' CHECK (status IN ('tahakkuk','faturalandi','tahsil','iptal','supheli')),
  due_on        date
);

-- Platform müşteri parasını TUTMAZ: yalnız komisyon tahsilatı ve taraflar arası ödeme BEYANI izlenir.
CREATE TABLE payments (
  id            bigserial PRIMARY KEY,
  commission_id bigint REFERENCES commissions(id),
  progress_payment_id bigint REFERENCES progress_payments(id),
  direction     text NOT NULL CHECK (direction IN ('komisyon_tahsilati','taraflar_arasi_beyan')),
  amount_kurus  bigint NOT NULL CHECK (amount_kurus > 0),
  method        text CHECK (method IN ('havale','kart','nakit','cek','diger')),
  paid_on       date NOT NULL,
  reference     text,
  CHECK (commission_id IS NOT NULL OR progress_payment_id IS NOT NULL)
);

CREATE TABLE invoices (
  id            bigserial PRIMARY KEY,
  commission_id bigint REFERENCES commissions(id),
  company_id    bigint NOT NULL REFERENCES companies(id),
  number        text UNIQUE,                     -- e-Fatura/e-Arşiv no (entegratörden)
  issued_on     date NOT NULL,
  net_kurus     bigint NOT NULL, vat_kurus bigint NOT NULL,
  status        text NOT NULL DEFAULT 'taslak' CHECK (status IN ('taslak','kesildi','iptal'))
);

-- ===== Güven ve iletişim =====
CREATE TABLE reviews (
  id          bigserial PRIMARY KEY,
  request_id  bigint NOT NULL REFERENCES requests(id),
  from_company_id bigint NOT NULL REFERENCES companies(id),
  to_company_id   bigint NOT NULL REFERENCES companies(id),
  score       smallint NOT NULL CHECK (score BETWEEN 1 AND 5),
  comment     text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, from_company_id),
  CHECK (from_company_id <> to_company_id)
);

CREATE TABLE notifications (
  id        bigserial PRIMARY KEY,
  user_id   bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel   text NOT NULL CHECK (channel IN ('uygulama','eposta','sms','whatsapp')),
  kind      text NOT NULL,                     -- islemsel / ticari (ticari ise İYS kontrolü)
  is_commercial boolean NOT NULL DEFAULT false,
  body      text NOT NULL,
  sent_at   timestamptz, read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE documents (
  id          bigserial PRIMARY KEY,
  company_id  bigint REFERENCES companies(id) ON DELETE CASCADE,
  owner_type  text NOT NULL CHECK (owner_type IN ('firma','makine','operator','sozlesme','is_emri','uyusmazlik')),
  owner_id    bigint NOT NULL,
  doc_type    text NOT NULL,                  -- vergi_levhasi, sigorta_policesi, muayene, operator_belgesi...
  storage_key text NOT NULL,                  -- nesne deposu anahtarı (dosya DB'de değil)
  sha256      text NOT NULL,
  expires_on  date,
  verified_by bigint REFERENCES users(id), verified_at timestamptz
);

CREATE TABLE disputes (
  id          bigserial PRIMARY KEY,
  request_id  bigint NOT NULL REFERENCES requests(id),
  opened_by   bigint NOT NULL REFERENCES users(id),
  reason      text NOT NULL CHECK (reason IN ('gecikme','ariza','eksik_is','odeme','hasar','is_kazasi','diger')),
  description text NOT NULL,
  status      text NOT NULL DEFAULT 'acik' CHECK (status IN ('acik','inceleniyor','uzlasildi','kapandi')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ===== Denetim =====
CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  at         timestamptz NOT NULL DEFAULT now(),
  actor_user_id bigint,
  entity     text NOT NULL,
  entity_id  bigint NOT NULL,
  action     text NOT NULL,
  old_status text, new_status text,
  data       jsonb
);

CREATE TABLE ai_events (                       -- YZ işlem kayıtları (maskelenmiş girdi)
  id          bigserial PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  user_id     bigint REFERENCES users(id),
  task        text NOT NULL,                   -- parse_request, rank_offers, price_anomaly, report
  provider    text NOT NULL,                   -- kural_tabanli / harici sağlayıcı adı
  model       text,
  input_redacted text NOT NULL,
  output      jsonb,
  latency_ms  int,
  ok          boolean NOT NULL,
  error       text
);

-- Kritik durum değişikliklerini otomatik kaydet
CREATE FUNCTION log_status_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO audit_log(actor_user_id, entity, entity_id, action, old_status, new_status)
    VALUES (nullif(current_setting('app.user_id', true), '')::bigint, TG_TABLE_NAME, NEW.id,
            lower(TG_OP), CASE WHEN TG_OP='UPDATE' THEN OLD.status END, NEW.status);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER t_requests_status     AFTER INSERT OR UPDATE OF status ON requests     FOR EACH ROW EXECUTE FUNCTION log_status_change();
CREATE TRIGGER t_offers_status       AFTER INSERT OR UPDATE OF status ON offers       FOR EACH ROW EXECUTE FUNCTION log_status_change();
CREATE TRIGGER t_reservations_status AFTER INSERT OR UPDATE OF status ON reservations FOR EACH ROW EXECUTE FUNCTION log_status_change();
CREATE TRIGGER t_work_orders_status  AFTER INSERT OR UPDATE OF status ON work_orders  FOR EACH ROW EXECUTE FUNCTION log_status_change();
CREATE TRIGGER t_commissions_status  AFTER INSERT OR UPDATE OF status ON commissions  FOR EACH ROW EXECUTE FUNCTION log_status_change();
CREATE TRIGGER t_disputes_status     AFTER INSERT OR UPDATE OF status ON disputes     FOR EACH ROW EXECUTE FUNCTION log_status_change();

CREATE INDEX ON requests(status, type);
CREATE INDEX ON offers(request_id);
CREATE INDEX ON offers(supplier_company_id);
CREATE INDEX ON machines(company_id) WHERE active;
CREATE INDEX ON audit_log(entity, entity_id);

INSERT INTO machine_categories(slug,name,needs_operator_cert) VALUES
 ('ekskavator','Paletli Ekskavatör',true),('mini_ekskavator','Mini Ekskavatör',true),
 ('lastikli_ekskavator','Lastikli Ekskavatör',true),('beko_loder','Beko Loder (JCB tipi)',true),
 ('yukleyici','Lastikli Yükleyici',true),('dozer','Dozer',true),('greyder','Greyder',true),
 ('silindir','Silindir',true),('kamyon','Damperli Kamyon',false),('lowbed','Lowbed / Tır',false),
 ('mobil_vinc','Mobil Vinç',true),('sepetli_platform','Sepetli Platform',true),
 ('kirici','Kırıcı Ataşmanı',false),('forklift','Forklift',true),('su_tankeri','Su Tankeri',false);
COMMIT;
