#!/bin/sh
# デモ用コンテナの起動処理
# 1. MariaDB を起動し、init.sql でテーブルを作り直す（ゲスト用のサンプルデータも入れる）
# 2. DB のパスワードを起動のたびにランダムに作る（リポジトリにパスワードを置かないため）
# 3. Render が指定するポート（PORT）で Apache を起動する
set -eu

APP_DIR=/var/www/html/my_fuel_project
DB_NAME=shared_todo_app
DB_USER=app
DB_PASSWORD=$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')

# --- MariaDB ---
mkdir -p /run/mysqld && chown mysql:mysql /run/mysqld
mysqld_safe > /dev/null 2>&1 &

i=0
until mysqladmin ping --silent 2> /dev/null; do
  i=$((i + 1))
  if [ "$i" -gt 60 ]; then
    echo "MariaDB did not start" >&2
    exit 1
  fi
  sleep 1
done

mysql -uroot <<SQL
DROP DATABASE IF EXISTS ${DB_NAME};
CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1';
ALTER USER '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE ON ${DB_NAME}.* TO '${DB_USER}'@'127.0.0.1';
FLUSH PRIVILEGES;
SQL
mysql -uroot "${DB_NAME}" < "${APP_DIR}/sql/init.sql"
# ゲスト用のアカウントとサンプルの ToDo（デモ環境だけ）
mysql -uroot "${DB_NAME}" < "${APP_DIR}/sql/demo_seed.sql"

# --- Apache ---
# アプリに渡す設定（PHP からは $_SERVER で読む）
cat > /etc/apache2/conf-enabled/demo-env.conf <<CONF
SetEnv FUEL_ENV production
SetEnv DEMO_MODE 1
SetEnv DB_HOST 127.0.0.1
SetEnv DB_NAME ${DB_NAME}
SetEnv DB_USER ${DB_USER}
SetEnv DB_PASSWORD ${DB_PASSWORD}
CONF
chmod 640 /etc/apache2/conf-enabled/demo-env.conf

PORT=${PORT:-80}
sed -i "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-enabled/000-default.conf

exec apache2-foreground
