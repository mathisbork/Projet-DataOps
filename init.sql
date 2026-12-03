CREATE DATABASE IF NOT EXISTS db_row;
CREATE DATABASE IF NOT EXISTS db_clean;

GRANT ALL PRIVILEGES ON db_row.* TO 'moov_worker'@'%';
GRANT ALL PRIVILEGES ON db_clean.* TO 'moov_worker'@'%';

CREATE USER IF NOT EXISTS 'moov_clean'@'%' IDENTIFIED BY 'passpass';
GRANT ALL PRIVILEGES ON db_row.* TO 'moov_clean'@'%';
GRANT ALL PRIVILEGES ON db_clean.* TO 'moov_clean'@'%';

FLUSH PRIVILEGES;