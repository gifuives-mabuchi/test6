# インストールガイド

## 必要な環境

- Node.js 18以上
- npm または yarn

## セットアップ手順

### 1. 依存関係のインストール

```bash
# ルートディレクトリで実行
npm install

# バックエンドの依存関係をインストール
cd backend
npm install

# フロントエンドの依存関係をインストール
cd ../frontend
npm install

# 共通モジュールのビルド
cd ../shared
npm install
npm run build
```

### 2. データベースのセットアップ

```bash
cd backend

# Prismaクライアントの生成
npx prisma generate

# マイグレーション実行（SQLiteデータベースを作成）
npx prisma migrate dev --name init

# サンプルデータのシード
npx prisma db seed
```

### 3. 開発サーバーの起動

2つのターミナルを開いて、それぞれで以下を実行：

**ターミナル1: バックエンド**
```bash
cd backend
npm run dev
```
バックエンドAPIは http://localhost:3000 で起動します。

**ターミナル2: フロントエンド**
```bash
cd frontend
npm run dev
```
フロントエンドは http://localhost:5173 で起動します。

### 4. アクセス

ブラウザで http://localhost:5173 を開いてアプリケーションにアクセスできます。

## トラブルシューティング

### Prismaエラーが発生する場合

```bash
cd backend
npx prisma generate
npx prisma migrate reset  # データベースをリセット
npx prisma db seed
```

### ポートが使用中の場合

`.env`ファイルでポート番号を変更できます：

**backend/.env**
```
PORT=3001
```

**frontend/.env**
```
VITE_API_URL=http://localhost:3001/api
```

### モジュールが見つからないエラー

```bash
# 各ディレクトリで再インストール
cd backend && npm install
cd ../frontend && npm install
cd ../shared && npm install && npm run build
```

## 本番環境へのデプロイ

### バックエンド

```bash
cd backend
npm run build
npm start
```

### フロントエンド

```bash
cd frontend
npm run build
# dist/ フォルダが生成されます
```

生成されたdist/フォルダを静的ホスティングサービス（Vercel、Netlify等）にデプロイできます。
