CREATE DATABASE IF NOT EXISTS cyber_mental_db;
USE cyber_mental_db;

CREATE TABLE IF NOT EXISTS analysis_results (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  text TEXT NOT NULL,
  cyberbullying VARCHAR(32) NOT NULL,
  sentiment VARCHAR(16) NOT NULL,
  mental_health_risk VARCHAR(16) NOT NULL,
  alert VARCHAR(128) NOT NULL,
  confidence_score DOUBLE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
