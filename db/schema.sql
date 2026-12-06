-- Narkissos MySQL şeması (MySQL 8 / MariaDB 10.5+)
-- Hostinger > Veritabanları > phpMyAdmin üzerinden de çalıştırılabilir.

CREATE TABLE IF NOT EXISTS products (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug          VARCHAR(160) NOT NULL UNIQUE,
  category      ENUM('kilif','charm','set') NOT NULL,
  name_tr       VARCHAR(200) NOT NULL,
  name_en       VARCHAR(200) NOT NULL DEFAULT '',
  description_tr TEXT,
  description_en TEXT,
  size          ENUM('A5','A6','Pocket') NULL,
  material      VARCHAR(40) NOT NULL DEFAULT 'hakiki-deri',
  colors        JSON NOT NULL,             -- [{ "key","tr","en","hex" }]
  price_try     DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_usd     DECIMAL(10,2) NOT NULL DEFAULT 0,
  images        JSON NOT NULL,             -- ["/uploads/....webp", ...]
  stock         ENUM('in_stock','low_stock','preorder','out_of_stock') NOT NULL DEFAULT 'in_stock',
  season        ENUM('ilkbahar','yaz','sonbahar','kis') NULL,
  theme         ENUM('gok','burc','mevsim','kisisel') NULL,
  charm_type    ENUM('kolye','atas','kalem','puskul','harf') NULL,
  icon          VARCHAR(160) NULL,         -- charm: çizim anahtarı · set: içerdiği charm'ın slug'ı
  booklet       ENUM('sudoku','cengel','kelime') NULL,
  featured      TINYINT(1) NOT NULL DEFAULT 0,
  is_new        TINYINT(1) NOT NULL DEFAULT 0,
  published     TINYINT(1) NOT NULL DEFAULT 1,
  sort_order    INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category, published, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(160) NOT NULL,
  phone       VARCHAR(40)  NULL,
  product     VARCHAR(255) NULL,
  message     TEXT NOT NULL,
  lang        CHAR(2) NOT NULL DEFAULT 'tr',
  is_read     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
