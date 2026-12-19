# Render（無料プラン）でデモを公開するための Dockerfile
# ローカル開発用の Dockerfile（ルート）とは分けている。
# 理由: Render の無料プランには MySQL がないため、アプリと MariaDB を1つのコンテナで動かす。
#       データは再起動で消えるが、デモでは毎回きれいな状態に戻る方が安全。
FROM php:7.3-apache

# Debian 11 のサポート終了で security のパッケージが取得できないため、その行を外す
# mbstring は公式イメージに最初から入っているので、追加するのは MariaDB と mysqli だけ
RUN sed -i '/security.debian.org/d' /etc/apt/sources.list && \
    apt-get update && \
    apt-get install -y --no-install-recommends mariadb-server && \
    rm -rf /var/lib/apt/lists/* && \
    docker-php-ext-install mysqli pdo_mysql

COPY docker/php.ini /usr/local/etc/php/
# 本番ではエラーの中身を画面に出さない
RUN printf 'display_errors = Off\nlog_errors = On\n' > /usr/local/etc/php/conf.d/zz-production.ini

# MariaDB のメモリを抑える（無料プランは512MB）
COPY docker/render/mariadb.cnf /etc/mysql/mariadb.conf.d/99-demo.cnf

RUN a2enmod rewrite headers && \
    sed -i 's!/var/www/html!/var/www/html/my_fuel_project/public!' /etc/apache2/sites-enabled/000-default.conf

COPY . /var/www/html/my_fuel_project

# ログ・キャッシュ・暗号化キー（初回アクセスで自動生成）を書き込めるようにする
RUN cd /var/www/html/my_fuel_project && \
    rm -f fuel/app/config/crypt.php && \
    chown -R www-data:www-data fuel/app/logs fuel/app/cache fuel/app/tmp fuel/app/config

COPY docker/render/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

CMD ["/usr/local/bin/entrypoint.sh"]
