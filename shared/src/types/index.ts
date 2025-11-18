export * from './staff';
export * from './client';
export * from './schedule';

/**
 * API レスポンス共通型
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: Date;
}

/**
 * ページネーションパラメータ
 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * ページネーション結果
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * 検索フィルター
 */
export interface SearchFilter {
  query?: string;
  dateFrom?: Date;
  dateTo?: Date;
  status?: string[];
  [key: string]: any;
}
