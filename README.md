## 共通事項
### 素材系
- パスワードの文字数は、8文字以上
- 英数字混合

### 技術系
- Reactで用いるライブラリ(例：import {Link} from "react-router-dom")は、React Hook Form。フォームで用いる。

## Reactについて
### 各ファイル
- **App.<mark style="background:magenta;">css</mark>** : 全体のレイアウト。ボタンや文字の大きさなど。システム全体のレイアウト。基本、いじらない。
- **page.<mark style="background:magenta;">css</mark>** : ページごとのレイアウト。ページのレイアウトを変更する際はこちらを修正
- **App.<mark>jsx</mark>** : SpringBootのControllerに近い役割。URLに応じて、画面を切り替える。目次的存在。**Reactファイル**。
- **main.<mark>jsx</mark>** : SpringBootのmainメソッドに近い役割。Reactアプリを起動し、HTMLに人ようなデータを流し込む。**Reactファイル**。
- **各ページ**(.jsx) : SpringBootのHTML / Thymeleaf テンプレート的存在。**Reactファイル**。

### React単体をPC上で起動する場合

Dockerで起動する場合、この操作は不要。PC上で起動する場合はNode.js・npmをインストールし、ルートから以下を実行する。API接続先の既定値は `http://localhost:8081` のため、バックもそのポートで起動する。

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

`npm.cmd ci` は初回準備や依存ライブラリ変更時に実行する。通常の起動は `npm.cmd run dev` のみでよい。

### Reactの役割
- 画面を作ること
- API(バックエンド)からJSON形式のデータをもらい、HTMLの可変部分にデータをはめ込む
- ユーザが入力したデータをJSON形式に変換し、APIへ送る
- （一部のセキュリティ）※ 関所的役割

### 注意
- HTMLのタグや属性名がReactだと異なる物がある（aタグやクラスなど）
- コンポーネントというページの塊単位で開発する　※開発が進んでくるとコンポーネントの入れ子構造になる
- 再利用できるパーツ(CSS含む)は、共通化する

## Docker

Docker Desktopを起動し、以下の操作はすべてプロジェクトのルートで実行する。React・Spring・PostgreSQLをまとめて起動するため、PCへのNode.js・Javaのインストールは不要。

### 初回準備

ルートに `.env.dev` を作成して、以下を記入する。このパスワードは各自のPC内の開発用DB向け。`.env.dev` はGitに追加しない。

```dotenv
DB_PASSWORD=jyobiken
```

これはDB接続用のパスワードだが、各自で設定しても可能。
PC上の `npm run dev` など、5173・8080番ポートを使っている開発サーバーは停止しておく。(React等)

### 起動

```
docker compose --env-file .env.dev -f docker-compose.dev.yml up --build --watch
```

### 既存dev環境での起動
```
docker compose -p jyobiken-dev --env-file .env.dev -f docker-compose.dev.yml up --build --watch --no-deps frontend
```

# この設定での各種リンク
- ログイン画面：<http://localhost:5173/login>
- 登録画面：<http://localhost:5173/register>
- API起動確認：<http://localhost:8080/actuator/health/readiness>

### 停止・バックの更新

起動中のターミナルで **Ctrl + C** を押すと停止する。次回も同じ起動コマンドを使う。

Javaコードを変更した場合は、別のターミナルでAPIを再ビルド・更新する。

```
docker compose --env-file .env.dev -f docker-compose.dev.yml up -d --build api
```

### DBと起動トラブル

- DBは各自のPCへ保存され、停止・再起動しても残る。チームメンバー間でアカウントや投稿は共有されない。
- 既存の `docker-compose.local.yml` のDBとは別のため、新環境では画面からアカウントを登録する。
- DB作成後に `.env.dev` だけを書き換えても、DB側のパスワードは変更されない。
