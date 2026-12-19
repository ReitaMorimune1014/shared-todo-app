<?php
/**
 * 本番（Render のデモ）用のDB設定。
 * 接続情報はリポジトリに置かず、起動時に Apache の SetEnv から受け取る
 * （docker/render/entrypoint.sh を参照）。
 */

$env = function ($key, $default = '') {
	if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') {
		return $_SERVER[$key];
	}
	$value = getenv($key);
	return $value !== false ? $value : $default;
};

return array(
	'default' => array(
		'type'        => 'mysqli',
		'connection'  => array(
			'hostname'   => $env('DB_HOST', '127.0.0.1'),
			'port'       => (int) $env('DB_PORT', '3306'),
			'database'   => $env('DB_NAME', 'shared_todo_app'),
			'username'   => $env('DB_USER', 'app'),
			'password'   => $env('DB_PASSWORD'),
			'persistent' => false,
		),
		'identifier'   => '`',
		'table_prefix' => '',
		'charset'      => 'utf8mb4',
		'collation'    => 'utf8mb4_unicode_ci',
		'enable_cache' => true,
		'profiling'    => false,
	),
);
