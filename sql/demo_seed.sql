-- デモ環境（Render）だけで読み込むサンプルデータ。
-- docker/render/entrypoint.sh が init.sql の後に読み込む。ローカル開発では使わない。
--
-- guest のパスワードは、ハッシュの形式になっていない文字列にしている。
-- password_verify() が必ず失敗するので、ログイン画面からはログインできず、
-- 「ゲストで試す」ボタン（Controller_Login::post_guest）からだけ使える。
-- ユーザー名が使われているので、同じ名前で新規登録することもできない。

INSERT INTO `users` (`id`, `username`, `password`) VALUES
  (1, 'guest', '!');

INSERT INTO `groups` (`id`, `name`) VALUES
  (1, 'デモ用グループ');

INSERT INTO `group_users` (`user_id`, `group_id`) VALUES
  (1, 1);

INSERT INTO `todos` (`title`, `description`, `due_date`, `priority`, `status`, `created_by`, `group_id`) VALUES
  ('週次ミーティングの資料を作る', '先週の進捗と今週の予定をまとめる', CURDATE() + INTERVAL 2 DAY, 3, 0, 1, 1),
  ('新人研修のチェックリストを見直す', '分かりにくかった項目を書き直す', CURDATE() + INTERVAL 7 DAY, 2, 0, 1, 1),
  ('備品の発注', NULL, CURDATE() - INTERVAL 1 DAY, 1, 1, 1, 1);
