import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';

// 環境変数の読み込み
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// リクエストログ
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ルート
app.use('/api', routes);

// ルートエンドポイント
app.get('/', (req, res) => {
  res.json({
    name: '訪問介護業務分担表管理システム API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      staff: '/api/staff',
      clients: '/api/clients',
      schedules: '/api/schedules',
    },
  });
});

// エラーハンドリング
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('エラー:', err);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'サーバーエラーが発生しました',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║   訪問介護業務分担表管理システム API サーバー          ║
╠════════════════════════════════════════════════════════╣
║   ポート: ${PORT}                                      ║
║   環境: ${process.env.NODE_ENV || 'development'}        ║
║   API URL: http://localhost:${PORT}/api                ║
╚════════════════════════════════════════════════════════╝
  `);
});

export default app;
