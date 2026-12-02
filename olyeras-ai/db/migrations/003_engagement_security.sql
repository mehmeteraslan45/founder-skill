-- Aşama B (fotoğraf, favori, kayıtlı arama, mesajlaşma) + güvenlik (2FA, deneme sınırı)
BEGIN;
CREATE TABLE machine_photos (
  id          bigserial PRIMARY KEY,
  machine_id  bigint NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
  storage_key text NOT NULL UNIQUE,              -- sha256 + uzantı; dosya DB'de değil
  mime        text NOT NULL CHECK (mime IN ('image/jpeg','image/png','image/webp')),
  bytes       int NOT NULL CHECK (bytes > 0 AND bytes <= 5242880),
  sort        smallint NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON machine_photos(machine_id, sort);

CREATE TABLE favorites (
  user_id    bigint REFERENCES users(id) ON DELETE CASCADE,
  machine_id bigint REFERENCES machines(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, machine_id)
);

CREATE TABLE saved_searches (
  id          bigserial PRIMARY KEY,
  user_id     bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label       text NOT NULL CHECK (char_length(label) <= 120),
  path        text NOT NULL CHECK (path LIKE '/makineler%' AND char_length(path) <= 500),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, path)
);

-- Mesajlaşma: talep + tedarikçi başına bir konu. İletişim bilgisi kabulden önce maskelenir.
CREATE TABLE message_threads (
  id                  bigserial PRIMARY KEY,
  request_id          bigint NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  supplier_company_id bigint NOT NULL REFERENCES companies(id),
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, supplier_company_id)
);
CREATE TABLE messages (
  id          bigserial PRIMARY KEY,
  thread_id   bigint NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  sender_user_id bigint NOT NULL REFERENCES users(id),
  sender_company_id bigint NOT NULL REFERENCES companies(id),
  body        text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  masked      boolean NOT NULL DEFAULT false,      -- iletişim bilgisi maskelendi mi
  read_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON messages(thread_id, id);

-- 2FA: secret uygulama düzeyinde AES-256-GCM ile şifreli (users.totp_secret), etkinleştirme zamanı
ALTER TABLE users ADD COLUMN totp_enabled_at timestamptz;
ALTER TABLE sessions ADD COLUMN mfa_pending boolean NOT NULL DEFAULT false;
-- Kullanılmış TOTP adımları (tekrar oynatma engeli)
CREATE TABLE totp_used (user_id bigint REFERENCES users(id) ON DELETE CASCADE, step bigint NOT NULL, PRIMARY KEY (user_id, step));

-- Deneme sınırı (sabit pencere). Anahtar: eylem + IP veya kullanıcı.
CREATE TABLE rate_limits (
  key          text NOT NULL,
  window_start timestamptz NOT NULL,
  count        int NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);
COMMIT;
