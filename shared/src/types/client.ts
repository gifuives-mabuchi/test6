/**
 * 介護度
 */
export enum CareLevel {
  SUPPORT_1 = 'SUPPORT_1', // 要支援1
  SUPPORT_2 = 'SUPPORT_2', // 要支援2
  CARE_1 = 'CARE_1', // 要介護1
  CARE_2 = 'CARE_2', // 要介護2
  CARE_3 = 'CARE_3', // 要介護3
  CARE_4 = 'CARE_4', // 要介護4
  CARE_5 = 'CARE_5', // 要介護5
}

/**
 * 必要なケア内容
 */
export enum RequiredCare {
  PHYSICAL_CARE = 'PHYSICAL_CARE', // 身体介護
  HOUSEWORK_SUPPORT = 'HOUSEWORK_SUPPORT', // 生活援助
  DEMENTIA_SUPPORT = 'DEMENTIA_SUPPORT', // 認知症対応
  MEDICAL_CARE = 'MEDICAL_CARE', // 医療的ケア
  BATHING = 'BATHING', // 入浴
  EXCRETION = 'EXCRETION', // 排泄
  MEAL = 'MEAL', // 食事
  TRANSFER = 'TRANSFER', // 移乗
  MEDICATION = 'MEDICATION', // 服薬管理
  GOING_OUT = 'GOING_OUT', // 外出支援
}

/**
 * 利用者の住所情報
 */
export interface Address {
  postalCode: string;
  prefecture: string; // 都道府県
  city: string; // 市区町村
  street: string; // 町名・番地
  building?: string; // 建物名・部屋番号
  latitude?: number;
  longitude?: number;
}

/**
 * 職員との相性記録
 */
export interface StaffCompatibility {
  staffId: string;
  compatibilityScore: number; // 相性スコア (0-100)
  notes?: string;
  lastUpdated: Date;
}

/**
 * 希望訪問時間
 */
export interface PreferredVisitTime {
  dayOfWeek?: number; // 0-6 (日-土) undefined = 毎日
  timeSlot: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'SPECIFIC'; // 時間帯
  specificTime?: string; // HH:mm (SPECIFIC の場合)
}

/**
 * 利用者情報
 */
export interface Client {
  id: string;
  clientNumber: string; // 利用者番号
  name: string;
  kanaName: string; // カナ名
  birthDate: Date;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  address: Address;
  phone: string;
  emergencyContact: {
    name: string;
    relationship: string; // 続柄
    phone: string;
  };
  careLevel: CareLevel;
  requiredCare: RequiredCare[];
  preferredVisitTimes: PreferredVisitTime[];
  specialNotes?: string; // 特記事項
  medicalConditions?: string[]; // 医療的な注意事項
  allergies?: string[]; // アレルギー
  preferredStaffGender?: 'MALE' | 'FEMALE' | 'NO_PREFERENCE'; // 希望職員性別
  staffCompatibility: StaffCompatibility[]; // 職員との相性
  contractStartDate: Date; // 契約開始日
  contractEndDate?: Date; // 契約終了日
  isActive: boolean; // 契約状態
  insuranceNumber: string; // 被保険者番号
  certificationValidUntil: Date; // 認定有効期限
  serviceProvider?: string; // 担当サービス提供責任者ID
  notes?: string; // 備考
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 利用者作成リクエスト
 */
export type CreateClientRequest = Omit<Client, 'id' | 'age' | 'createdAt' | 'updatedAt'>;

/**
 * 利用者更新リクエスト
 */
export type UpdateClientRequest = Partial<CreateClientRequest>;
