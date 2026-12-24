# shared-todo-app

グループでToDoを共有できるWebアプリです。
ToDoの作成・編集・削除・状態の更新を、ページを再読み込みせずに行えます。

## 画面
![グループ一覧](images/groups.png)
![ToDo一覧](images/ToDo.png)

## 主な機能
- ユーザー登録・ログイン
- グループの作成、招待URLによるグループ参加
- ToDoの作成・編集・削除
- 非同期のステータス更新（ページの再読み込みなし）
- 優先度・期限の設定、未完了フィルタ、優先度・期限順のソート
- トランザクションによる、グループ作成時のデータの整合性維持

## 使用技術
| 分類 | 技術 |
|---|---|
| フロントエンド | HTML / CSS / JavaScript / Knockout.js（Fetch API） |
| バックエンド | PHP 7.3 / FuelPHP |
| データベース | MySQL 8.0 |
| 開発環境 | Docker / Docker Compose / Git・GitHub（GitHub Flow） |

## 起動方法
必要なもの: Docker（Docker Compose が使えること）

```bash
git clone https://github.com/ReitaMorimune1014/shared-todo-app.git
cd shared-todo-app/docker
docker compose up -d --build
```
1. 初回は、DBの初期化に30〜60秒かかります。この間は「Connection refused」と表示されることがあるので、少し待ちます
2. DBのテーブルは、初回の起動時に自動で作られます（`sql/init.sql`）
3. ブラウザで http://localhost を開きます
4. 新規登録でユーザーを作成してログインします
5. グループを作成し、ToDoを追加して、ステータスの更新・編集・削除を試せます

よくあるつまずき
- ポート80が使用中: `docker/docker-compose.yml` の `"80:80"` を `"8080:80"` に変えて、http://localhost:8080 を開く
- DBを最初からやり直す: `docker compose down -v` のあと、もう一度 `docker compose up -d --build`（`init.sql` は、DBが空のときだけ実行されます）
- 画面が表示されない: `docker compose logs app` と、`fuel/app/logs/` のログを確認する

※ DBのパスワード（`root`）は、ローカル開発専用です。公開環境では使わないでください。
※ 暗号化キー（`fuel/app/config/crypt.php`）は、Gitで管理していません。初回アクセス時に自動で作られます。

## デモ（Render）

- `docker/render/Dockerfile` で、アプリと MariaDB を1つのコンテナにして Render の無料プランで公開しています
- 無料プランには MySQL がないため、この構成にしました。**データは再起動のたびに消え、最初の状態に戻ります**
- しばらくアクセスがないと停止するため、最初の表示に1分ほどかかることがあります
- DB のパスワードは起動のたびにランダムに作るので、リポジトリには置いていません
- 使い方: ログイン画面の「ゲストで試す（登録不要）」から、サンプルの ToDo が入った状態で試せます。「新規登録」で自分のアカウントを作ることもできます
- ゲストは全員で1つのアカウントを使うため、ほかの人の操作も見えます。データは再起動のたびに最初の状態に戻ります
- ゲストログインはデモ環境（`DEMO_MODE=1`）だけで有効です。ローカル開発では表示されません

## ドキュメント
- [要件定義](docs/requirements.md)
- [DB設計](docs/db-design.md)

## 工夫した点
- **非同期処理**: Knockout.js と Fetch API で、ページを再読み込みせずに更新
- **ソート処理の共通化**: ToDoの追加時と編集時で重複していたソートを関数にまとめ、保守性を上げた
- **状態管理**: observable / computed で、画面とデータを同期
- **セキュリティ**: CSRFトークン、`JSON_HEX_*` によるXSS対策、状態を変える処理はPOSTに統一、グループ招待時のメンバー確認、パスワードは `password_hash` で保存

## 苦労した点
非同期でToDoを追加したとき、表示の順番が崩れました。
原因を調べると、サーバー側の並び順と、クライアント側の observableArray の並び順が一致していないことでした。
そこで、クライアント側でも同じ並べ替えを行い、表示順をそろえました。

## 今後の改善
検索機能 / ドラッグ＆ドロップの並べ替え / ページネーション / バリデーション強化 / テストコードの追加 / 他のユーザーの変更を自動で反映する仕組み（ポーリングなど）/ TypeScript化 / React等への移行

## 開発スケジュール（当初）
着手 4/26、完了予定 5/26。要件定義 → 設計 → チェック → 実装 → テスト → レビュー → 修正。
