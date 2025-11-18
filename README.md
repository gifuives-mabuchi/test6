# 訪問介護業務分担表管理システム

## 概要

訪問介護事業所向けの業務分担表（スケジュール）管理システムです。
職員と利用者の最適なマッチング、介護保険ルールの自動チェック、急な欠員への対応を支援します。

## 主要機能

### 1. スケジュール管理
- 日次・週次・月次のスケジュール表示
- ドラッグ&ドロップでの割り振り
- 職員別・利用者別の表示切り替え

### 2. 職員管理
- 基本情報（氏名、連絡先、勤務形態）
- 資格情報（介護福祉士、初任者研修など）
- スキル情報（認知症ケア、医療的ケアなど）
- 勤務可能時間・曜日
- 能力評価とパフォーマンス分析

### 3. 利用者管理
- 基本情報（氏名、住所、連絡先）
- 介護度（要支援1-2、要介護1-5）
- 必要なケア内容
- 希望訪問時間
- 相性管理（職員との相性記録）

### 4. 最適割り振り機能
- 職員の能力とスキルマッチング
- 地理的な移動距離の最適化
- 介護保険ルールの自動チェック
- AIによる最適化提案

### 5. 介護保険ルール対応
- **2時間ルール**：同一利用者への訪問は2時間以上空ける
- **初回加算**：新規利用者への初回訪問
- **特定事業所加算**：要件確認
- **サービス提供責任者の配置基準**
- **訪問時間の区分**（20分未満、30分以上1時間未満、1時間以上など）

### 6. 欠員対応機能
- ワンクリックで代替職員の候補表示
- 自動再割り振りアルゴリズム
- 緊急度に応じた優先順位付け
- 職員への一斉通知機能

## 技術スタック

- **フロントエンド**：React 18 + TypeScript + Vite + Material-UI
- **バックエンド**：Node.js + Express + TypeScript
- **データベース**：SQLite (開発) / PostgreSQL (本番)
- **ORM**：Prisma
- **状態管理**：React Query + Zustand
- **日付処理**：date-fns

## セットアップ

### 前提条件
- Node.js 18以上
- npm または yarn

### インストール

```bash
# 依存関係のインストール
npm run install:all

# データベースのセットアップ
cd backend
npx prisma migrate dev
npx prisma db seed

# 開発サーバーの起動
cd ..
npm run dev
```

### アクセス
- フロントエンド: http://localhost:5173
- バックエンドAPI: http://localhost:3000

## ディレクトリ構成

```
care-visit-scheduler/
├── backend/              # バックエンドAPI
│   ├── src/
│   │   ├── controllers/  # コントローラー
│   │   ├── services/     # ビジネスロジック
│   │   ├── models/       # データモデル
│   │   ├── routes/       # APIルート
│   │   ├── utils/        # ユーティリティ
│   │   └── validators/   # バリデーション
│   ├── prisma/          # Prismaスキーマ
│   └── tests/           # テスト
├── frontend/            # フロントエンド
│   ├── src/
│   │   ├── components/  # Reactコンポーネント
│   │   ├── pages/       # ページコンポーネント
│   │   ├── hooks/       # カスタムフック
│   │   ├── services/    # API通信
│   │   ├── store/       # 状態管理
│   │   └── utils/       # ユーティリティ
│   └── tests/          # テスト
└── shared/             # 共通型定義
    └── types/

```

## API仕様

### 職員関連
- `GET /api/staff` - 職員一覧取得
- `POST /api/staff` - 職員登録
- `GET /api/staff/:id` - 職員詳細取得
- `PUT /api/staff/:id` - 職員情報更新
- `DELETE /api/staff/:id` - 職員削除

### 利用者関連
- `GET /api/clients` - 利用者一覧取得
- `POST /api/clients` - 利用者登録
- `GET /api/clients/:id` - 利用者詳細取得
- `PUT /api/clients/:id` - 利用者情報更新
- `DELETE /api/clients/:id` - 利用者削除

### スケジュール関連
- `GET /api/schedules` - スケジュール一覧取得
- `POST /api/schedules` - スケジュール登録
- `PUT /api/schedules/:id` - スケジュール更新
- `DELETE /api/schedules/:id` - スケジュール削除
- `POST /api/schedules/optimize` - 最適割り振り実行
- `POST /api/schedules/reassign` - 欠員時の再割り当て

### 分析関連
- `GET /api/analytics/staff/:id` - 職員パフォーマンス分析
- `GET /api/analytics/optimization` - 割り振り最適化提案

## 介護保険ルール詳細

### 2時間ルール
同一利用者への訪問サービスは、前回の訪問終了時刻から2時間以上空ける必要があります。
システムは自動的にこのルールをチェックし、違反がある場合は警告を表示します。

### 初回加算
新規利用者または契約変更後の初回訪問時に算定可能な加算です。
システムは自動的に初回訪問を判定し、加算対象としてマークします。

### サービス提供責任者の配置
サービス提供責任者の配置基準を満たしているかをチェックします。

## ライセンス

MIT License

## 開発者向けメモ

### テストの実行
```bash
npm test
```

### ビルド
```bash
npm run build
```

### データベースマイグレーション
```bash
cd backend
npx prisma migrate dev --name <migration_name>
```
