/**
 * 職員の資格種別
 */
export enum Qualification {
  CARE_WORKER = 'CARE_WORKER', // 介護福祉士
  BEGINNER_TRAINING = 'BEGINNER_TRAINING', // 初任者研修
  PRACTICAL_TRAINING = 'PRACTICAL_TRAINING', // 実務者研修
  CARE_MANAGER = 'CARE_MANAGER', // ケアマネジャー
  NURSE = 'NURSE', // 看護師
  HELPER_2 = 'HELPER_2', // ヘルパー2級
}

/**
 * 職員のスキル種別
 */
export enum Skill {
  DEMENTIA_CARE = 'DEMENTIA_CARE', // 認知症ケア
  MEDICAL_CARE = 'MEDICAL_CARE', // 医療的ケア
  BATHING_ASSISTANCE = 'BATHING_ASSISTANCE', // 入浴介助
  MEAL_ASSISTANCE = 'MEAL_ASSISTANCE', // 食事介助
  EXCRETION_CARE = 'EXCRETION_CARE', // 排泄介助
  TRANSFER_ASSISTANCE = 'TRANSFER_ASSISTANCE', // 移乗介助
  HOUSEWORK = 'HOUSEWORK', // 生活援助
  GOING_OUT_SUPPORT = 'GOING_OUT_SUPPORT', // 外出支援
  MEDICATION_ASSISTANCE = 'MEDICATION_ASSISTANCE', // 服薬介助
}

/**
 * 勤務形態
 */
export enum EmploymentType {
  FULL_TIME = 'FULL_TIME', // 正社員
  PART_TIME = 'PART_TIME', // パート
  CONTRACT = 'CONTRACT', // 契約社員
  TEMPORARY = 'TEMPORARY', // 派遣
}

/**
 * 勤務可能時間帯
 */
export interface AvailableTime {
  dayOfWeek: number; // 0-6 (日-土)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

/**
 * 職員の能力評価
 */
export interface StaffAbility {
  skillId: Skill;
  proficiencyLevel: number; // 1-5 (1: 初級, 5: エキスパート)
  experienceYears: number; // 経験年数
}

/**
 * 職員情報
 */
export interface Staff {
  id: string;
  employeeNumber: string; // 職員番号
  name: string;
  kanaName: string; // カナ名
  email: string;
  phone: string;
  emergencyContact?: string; // 緊急連絡先
  employmentType: EmploymentType;
  qualifications: Qualification[];
  skills: StaffAbility[];
  availableTimes: AvailableTime[];
  isServiceProvider: boolean; // サービス提供責任者フラグ
  maxVisitsPerDay: number; // 1日の最大訪問件数
  transportationMethod: 'CAR' | 'BICYCLE' | 'PUBLIC_TRANSPORT' | 'WALK'; // 移動手段
  baseLocation?: {
    latitude: number;
    longitude: number;
  }; // 勤務拠点の位置
  performanceScore: number; // パフォーマンススコア (0-100)
  isActive: boolean; // 稼働状態
  hireDate: Date; // 入社日
  notes?: string; // 備考
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 職員作成リクエスト
 */
export type CreateStaffRequest = Omit<Staff, 'id' | 'createdAt' | 'updatedAt' | 'performanceScore'>;

/**
 * 職員更新リクエスト
 */
export type UpdateStaffRequest = Partial<CreateStaffRequest>;
