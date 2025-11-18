/**
 * 訪問サービスの種別
 */
export enum ServiceType {
  PHYSICAL_CARE = 'PHYSICAL_CARE', // 身体介護
  HOUSEWORK_SUPPORT = 'HOUSEWORK_SUPPORT', // 生活援助
  COMBINED = 'COMBINED', // 身体介護・生活援助の組み合わせ
}

/**
 * 訪問時間区分（介護保険の報酬区分）
 */
export enum ServiceDuration {
  UNDER_20MIN = 'UNDER_20MIN', // 20分未満
  OVER_20MIN = 'OVER_20MIN', // 20分以上30分未満
  OVER_30MIN = 'OVER_30MIN', // 30分以上1時間未満
  OVER_1HOUR = 'OVER_1HOUR', // 1時間以上1時間30分未満
  OVER_1HOUR_30MIN = 'OVER_1HOUR_30MIN', // 1時間30分以上
}

/**
 * スケジュールのステータス
 */
export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED', // 予定
  IN_PROGRESS = 'IN_PROGRESS', // 実施中
  COMPLETED = 'COMPLETED', // 完了
  CANCELLED = 'CANCELLED', // キャンセル
  ABSENT = 'ABSENT', // 不在
  EMERGENCY_CANCELLED = 'EMERGENCY_CANCELLED', // 緊急キャンセル
}

/**
 * 加算種別
 */
export enum AdditionType {
  FIRST_TIME = 'FIRST_TIME', // 初回加算
  EMERGENCY = 'EMERGENCY', // 緊急時訪問介護加算
  TWO_PERSON = 'TWO_PERSON', // 2人介護加算
  SPECIFIC_OFFICE_1 = 'SPECIFIC_OFFICE_1', // 特定事業所加算I
  SPECIFIC_OFFICE_2 = 'SPECIFIC_OFFICE_2', // 特定事業所加算II
  SPECIFIC_OFFICE_3 = 'SPECIFIC_OFFICE_3', // 特定事業所加算III
  DEMENTIA_SPECIALIST = 'DEMENTIA_SPECIALIST', // 認知症専門ケア加算
  SERVICE_PROVIDER_VISIT = 'SERVICE_PROVIDER_VISIT', // サービス提供責任者同行訪問
}

/**
 * 介護保険ルール違反
 */
export interface RuleViolation {
  ruleType: 'TWO_HOUR_RULE' | 'MAX_VISITS' | 'REQUIRED_SKILL' | 'SERVICE_PROVIDER' | 'CERTIFICATION_EXPIRED';
  severity: 'ERROR' | 'WARNING' | 'INFO';
  message: string;
  relatedScheduleIds?: string[];
}

/**
 * スケジュール（訪問予定）
 */
export interface Schedule {
  id: string;
  clientId: string;
  staffId: string;
  serviceType: ServiceType;
  serviceDuration: ServiceDuration;
  scheduledDate: Date;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  estimatedDurationMinutes: number; // 予定所要時間（分）
  actualStartTime?: string; // 実際の開始時間 HH:mm
  actualEndTime?: string; // 実際の終了時間 HH:mm
  status: ScheduleStatus;
  additions: AdditionType[]; // 適用加算
  serviceDetails: string[]; // サービス内容詳細
  specialInstructions?: string; // 特別な指示
  travelTimeFromPrevious?: number; // 前の訪問先からの移動時間（分）
  travelDistanceFromPrevious?: number; // 前の訪問先からの移動距離（km）
  ruleViolations: RuleViolation[]; // ルール違反チェック結果
  serviceReport?: {
    // サービス実施記録
    providedServices: string[];
    clientCondition: string;
    notes: string;
    signature?: string;
    reportedAt: Date;
  };
  isFirstVisit: boolean; // 初回訪問フラグ
  requiresTwoStaff: boolean; // 2人体制が必要
  secondStaffId?: string; // 2人目の職員ID
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * スケジュール作成リクエスト
 */
export type CreateScheduleRequest = Omit<
  Schedule,
  'id' | 'createdAt' | 'updatedAt' | 'ruleViolations' | 'actualStartTime' | 'actualEndTime' | 'serviceReport'
>;

/**
 * スケジュール更新リクエスト
 */
export type UpdateScheduleRequest = Partial<CreateScheduleRequest>;

/**
 * 日次スケジュール概要
 */
export interface DailyScheduleSummary {
  date: Date;
  totalVisits: number;
  completedVisits: number;
  cancelledVisits: number;
  staffUtilization: {
    staffId: string;
    staffName: string;
    scheduledVisits: number;
    completedVisits: number;
    totalWorkingHours: number;
  }[];
  violations: RuleViolation[];
}

/**
 * 最適化リクエスト
 */
export interface OptimizationRequest {
  date: Date;
  staffIds: string[]; // 対象職員
  clientIds: string[]; // 対象利用者
  existingSchedules?: string[]; // 既存のスケジュールID（固定）
  constraints: {
    respectStaffPreferences: boolean; // 職員の希望を尊重
    respectClientPreferences: boolean; // 利用者の希望を尊重
    minimizeTravelTime: boolean; // 移動時間を最小化
    balanceWorkload: boolean; // 業務量を均等化
    prioritizeCompatibility: boolean; // 相性を優先
  };
}

/**
 * 最適化結果
 */
export interface OptimizationResult {
  schedules: Schedule[];
  score: number; // 最適化スコア (0-100)
  metrics: {
    totalTravelTime: number; // 総移動時間（分）
    totalTravelDistance: number; // 総移動距離（km）
    averageWorkload: number; // 平均業務量
    workloadStandardDeviation: number; // 業務量の標準偏差
    compatibilityScore: number; // 相性スコア平均
    violations: RuleViolation[];
  };
  alternatives?: OptimizationResult[]; // 代替案
}

/**
 * 再割り当てリクエスト（欠員対応）
 */
export interface ReassignmentRequest {
  absentStaffId: string; // 欠員となった職員ID
  date: Date;
  reason: string; // 欠員理由
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; // 緊急度
}

/**
 * 再割り当て候補
 */
export interface ReassignmentCandidate {
  scheduleId: string;
  originalStaffId: string;
  candidateStaffId: string;
  candidateStaffName: string;
  feasibilityScore: number; // 実現可能性スコア (0-100)
  reasons: string[]; // 推奨理由
  concerns: string[]; // 懸念事項
  requiredAdjustments: {
    // 必要な調整
    scheduleId: string;
    currentTime: string;
    suggestedTime: string;
    reason: string;
  }[];
}

/**
 * 再割り当て結果
 */
export interface ReassignmentResult {
  affectedSchedules: Schedule[];
  candidates: ReassignmentCandidate[];
  autoAssignedCount: number; // 自動割り当て数
  manualReviewCount: number; // 手動確認必要数
  impossibleCount: number; // 対応不可能数
}
