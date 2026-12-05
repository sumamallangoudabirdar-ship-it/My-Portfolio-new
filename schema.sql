CREATE DATABASE IF NOT EXISTS leafguard_ai;
USE leafguard_ai;

CREATE TABLE IF NOT EXISTS leaf_scans (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  image_name VARCHAR(255) NOT NULL,
  lesion_area_pct DECIMAL(5,2) NOT NULL,
  severity_level VARCHAR(32) NOT NULL,
  predicted_disease VARCHAR(160) NULL,
  confidence_pct DECIMAL(5,2) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
