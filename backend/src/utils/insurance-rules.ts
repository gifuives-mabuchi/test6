import { Schedule, RuleViolation } from '@care-scheduler/shared';
import { differenceInMinutes, parse, format } from 'date-fns';

/**
 * 介護保険ルールの検証ユーティリティ
 */
export class InsuranceRulesValidator {
  /**
   * 2時間ルールの検証
   * 同一利用者への訪問は前回の訪問終了時刻から2時間以上空ける必要がある
   */
  static validateTwoHourRule(
    schedule: Schedule,
    existingSchedules: Schedule[]
  ): RuleViolation | null {
    const sameClientSchedules = existingSchedules.filter(
      (s) =>
        s.clientId === schedule.clientId &&
        s.id !== schedule.id &&
        s.scheduledDate.toDateString() === schedule.scheduledDate.toDateString() &&
        s.status !== 'CANCELLED' &&
        s.status !== 'EMERGENCY_CANCELLED'
    );

    for (const existing of sameClientSchedules) {
      const existingEnd = parse(existing.endTime, 'HH:mm', schedule.scheduledDate);
      const newStart = parse(schedule.startTime, 'HH:mm', schedule.scheduledDate);
      const minutesDiff = differenceInMinutes(newStart, existingEnd);

      if (Math.abs(minutesDiff) < 120) {
        return {
          ruleType: 'TWO_HOUR_RULE',
          severity: 'ERROR',
          message: `2時間ルール違反: 前回訪問終了（${existing.endTime}）から2時間未満です（${minutesDiff}分）`,
          relatedScheduleIds: [existing.id],
        };
      }
    }

    return null;
  }

  /**
   * 職員の1日の最大訪問件数チェック
   */
  static validateMaxVisitsPerDay(
    schedule: Schedule,
    existingSchedules: Schedule[],
    maxVisits: number
  ): RuleViolation | null {
    const sameStaffSchedules = existingSchedules.filter(
      (s) =>
        s.staffId === schedule.staffId &&
        s.scheduledDate.toDateString() === schedule.scheduledDate.toDateString() &&
        s.status !== 'CANCELLED' &&
        s.status !== 'EMERGENCY_CANCELLED'
    );

    if (sameStaffSchedules.length >= maxVisits) {
      return {
        ruleType: 'MAX_VISITS',
        severity: 'ERROR',
        message: `最大訪問件数超過: この職員は既に${sameStaffSchedules.length}件の訪問が予定されています（上限: ${maxVisits}件）`,
      };
    }

    return null;
  }

  /**
   * 職員のスキル要件チェック
   */
  static validateRequiredSkills(
    schedule: Schedule,
    staffSkills: any[],
    requiredCare: string[]
  ): RuleViolation | null {
    const staffSkillIds = staffSkills.map((s) => s.skillId);

    // サービスタイプに応じた必須スキルマッピング
    const requiredSkillsMap: { [key: string]: string[] } = {
      DEMENTIA_SUPPORT: ['DEMENTIA_CARE'],
      MEDICAL_CARE: ['MEDICAL_CARE'],
      BATHING: ['BATHING_ASSISTANCE'],
      EXCRETION: ['EXCRETION_CARE'],
      TRANSFER: ['TRANSFER_ASSISTANCE'],
    };

    const missingSkills: string[] = [];

    for (const care of requiredCare) {
      const requiredSkills = requiredSkillsMap[care] || [];
      for (const skill of requiredSkills) {
        if (!staffSkillIds.includes(skill)) {
          missingSkills.push(skill);
        }
      }
    }

    if (missingSkills.length > 0) {
      return {
        ruleType: 'REQUIRED_SKILL',
        severity: 'WARNING',
        message: `スキル不足の可能性: ${missingSkills.join(', ')}のスキルが必要です`,
      };
    }

    return null;
  }

  /**
   * 認定有効期限チェック
   */
  static validateCertificationExpiry(
    schedule: Schedule,
    certificationValidUntil: Date
  ): RuleViolation | null {
    if (schedule.scheduledDate > certificationValidUntil) {
      return {
        ruleType: 'CERTIFICATION_EXPIRED',
        severity: 'ERROR',
        message: `認定期限切れ: 利用者の認定有効期限（${format(
          certificationValidUntil,
          'yyyy/MM/dd'
        )}）を超えています`,
      };
    }

    // 期限が30日以内の場合は警告
    const daysUntilExpiry = differenceInMinutes(certificationValidUntil, schedule.scheduledDate) / 1440;
    if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
      return {
        ruleType: 'CERTIFICATION_EXPIRED',
        severity: 'WARNING',
        message: `認定期限接近: 利用者の認定有効期限まで${Math.floor(daysUntilExpiry)}日です`,
      };
    }

    return null;
  }

  /**
   * サービス提供責任者の配置チェック
   * 初回訪問時はサービス提供責任者が同行または訪問する必要がある
   */
  static validateServiceProviderRequirement(
    schedule: Schedule,
    isStaffServiceProvider: boolean
  ): RuleViolation | null {
    if (schedule.isFirstVisit && !isStaffServiceProvider) {
      return {
        ruleType: 'SERVICE_PROVIDER',
        severity: 'WARNING',
        message: '初回訪問: サービス提供責任者の同行が推奨されます',
      };
    }

    return null;
  }

  /**
   * 時間帯の重複チェック
   */
  static validateTimeOverlap(
    schedule: Schedule,
    existingSchedules: Schedule[]
  ): RuleViolation | null {
    const sameStaffSchedules = existingSchedules.filter(
      (s) =>
        s.staffId === schedule.staffId &&
        s.id !== schedule.id &&
        s.scheduledDate.toDateString() === schedule.scheduledDate.toDateString() &&
        s.status !== 'CANCELLED' &&
        s.status !== 'EMERGENCY_CANCELLED'
    );

    for (const existing of sameStaffSchedules) {
      const existingStart = parse(existing.startTime, 'HH:mm', schedule.scheduledDate);
      const existingEnd = parse(existing.endTime, 'HH:mm', schedule.scheduledDate);
      const newStart = parse(schedule.startTime, 'HH:mm', schedule.scheduledDate);
      const newEnd = parse(schedule.endTime, 'HH:mm', schedule.scheduledDate);

      // 時間帯の重複チェック
      if (
        (newStart >= existingStart && newStart < existingEnd) ||
        (newEnd > existingStart && newEnd <= existingEnd) ||
        (newStart <= existingStart && newEnd >= existingEnd)
      ) {
        return {
          ruleType: 'TWO_HOUR_RULE',
          severity: 'ERROR',
          message: `時間帯重複: ${existing.startTime}-${existing.endTime}と重複しています`,
          relatedScheduleIds: [existing.id],
        };
      }
    }

    return null;
  }

  /**
   * すべてのルールを検証
   */
  static validateAllRules(
    schedule: Schedule,
    existingSchedules: Schedule[],
    staffData: {
      maxVisitsPerDay: number;
      skills: any[];
      isServiceProvider: boolean;
    },
    clientData: {
      requiredCare: string[];
      certificationValidUntil: Date;
    }
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    // 時間帯重複チェック
    const overlapViolation = this.validateTimeOverlap(schedule, existingSchedules);
    if (overlapViolation) violations.push(overlapViolation);

    // 2時間ルールチェック
    const twoHourViolation = this.validateTwoHourRule(schedule, existingSchedules);
    if (twoHourViolation) violations.push(twoHourViolation);

    // 最大訪問件数チェック
    const maxVisitsViolation = this.validateMaxVisitsPerDay(
      schedule,
      existingSchedules,
      staffData.maxVisitsPerDay
    );
    if (maxVisitsViolation) violations.push(maxVisitsViolation);

    // スキル要件チェック
    const skillsViolation = this.validateRequiredSkills(
      schedule,
      staffData.skills,
      clientData.requiredCare
    );
    if (skillsViolation) violations.push(skillsViolation);

    // 認定有効期限チェック
    const certificationViolation = this.validateCertificationExpiry(
      schedule,
      clientData.certificationValidUntil
    );
    if (certificationViolation) violations.push(certificationViolation);

    // サービス提供責任者チェック
    const serviceProviderViolation = this.validateServiceProviderRequirement(
      schedule,
      staffData.isServiceProvider
    );
    if (serviceProviderViolation) violations.push(serviceProviderViolation);

    return violations;
  }

  /**
   * 初回加算の判定
   */
  static isEligibleForFirstTimeAddition(
    clientId: string,
    existingSchedules: Schedule[]
  ): boolean {
    // この利用者への過去の訪問実績をチェック
    const completedVisits = existingSchedules.filter(
      (s) => s.clientId === clientId && s.status === 'COMPLETED'
    );

    return completedVisits.length === 0;
  }

  /**
   * 特定事業所加算の要件チェック
   */
  static checkSpecificOfficeAdditionRequirements(
    totalStaff: number,
    serviceProviderCount: number,
    careWorkerRatio: number
  ): {
    eligible: boolean;
    level?: 1 | 2 | 3;
    reason?: string;
  } {
    // 特定事業所加算I: 最も厳しい要件
    if (
      totalStaff >= 20 &&
      serviceProviderCount >= 3 &&
      careWorkerRatio >= 0.5
    ) {
      return {
        eligible: true,
        level: 1,
      };
    }

    // 特定事業所加算II: 中程度の要件
    if (
      totalStaff >= 10 &&
      serviceProviderCount >= 2 &&
      careWorkerRatio >= 0.3
    ) {
      return {
        eligible: true,
        level: 2,
      };
    }

    // 特定事業所加算III: 緩やかな要件
    if (totalStaff >= 7 && serviceProviderCount >= 1) {
      return {
        eligible: true,
        level: 3,
      };
    }

    return {
      eligible: false,
      reason: '特定事業所加算の要件を満たしていません',
    };
  }
}
