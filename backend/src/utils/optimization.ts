import {
  Schedule,
  Staff,
  Client,
  OptimizationRequest,
  OptimizationResult,
  CreateScheduleRequest,
} from '@care-scheduler/shared';
import { InsuranceRulesValidator } from './insurance-rules';
import { parse, differenceInMinutes } from 'date-fns';

/**
 * 2地点間の距離を計算（Haversine formula）
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // 地球の半径 (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * 移動時間を計算（移動手段を考慮）
 */
function calculateTravelTime(
  distance: number,
  transportationMethod: string
): number {
  const speedMap: { [key: string]: number } = {
    CAR: 40, // 40km/h
    BICYCLE: 15, // 15km/h
    PUBLIC_TRANSPORT: 30, // 30km/h
    WALK: 4, // 4km/h
  };

  const speed = speedMap[transportationMethod] || 30;
  return (distance / speed) * 60; // 分に変換
}

/**
 * スタッフと利用者の相性スコアを取得
 */
function getCompatibilityScore(staff: Staff, client: Client): number {
  try {
    const compatibility = JSON.parse(client.staffCompatibility);
    const match = compatibility.find((c: any) => c.staffId === staff.id);
    return match?.compatibilityScore || 50; // デフォルトは50
  } catch {
    return 50;
  }
}

/**
 * スタッフのスキルマッチングスコアを計算
 */
function calculateSkillMatchScore(staff: Staff, client: Client): number {
  try {
    const staffSkills = JSON.parse(staff.skills);
    const requiredCare = JSON.parse(client.requiredCare);

    const skillMap: { [key: string]: string[] } = {
      DEMENTIA_SUPPORT: ['DEMENTIA_CARE'],
      MEDICAL_CARE: ['MEDICAL_CARE'],
      BATHING: ['BATHING_ASSISTANCE'],
      EXCRETION: ['EXCRETION_CARE'],
      MEAL: ['MEAL_ASSISTANCE'],
      TRANSFER: ['TRANSFER_ASSISTANCE'],
      HOUSEWORK_SUPPORT: ['HOUSEWORK'],
      GOING_OUT: ['GOING_OUT_SUPPORT'],
    };

    let totalRequired = 0;
    let totalMatched = 0;
    let totalProficiency = 0;

    for (const care of requiredCare) {
      const requiredSkills = skillMap[care] || [];
      totalRequired += requiredSkills.length;

      for (const skillId of requiredSkills) {
        const staffSkill = staffSkills.find((s: any) => s.skillId === skillId);
        if (staffSkill) {
          totalMatched++;
          totalProficiency += staffSkill.proficiencyLevel; // 1-5
        }
      }
    }

    if (totalRequired === 0) return 75; // 特別なスキル不要の場合

    const matchRatio = totalMatched / totalRequired;
    const avgProficiency = totalMatched > 0 ? totalProficiency / totalMatched / 5 : 0;

    return matchRatio * 60 + avgProficiency * 40; // 0-100
  } catch {
    return 50;
  }
}

/**
 * スタッフの勤務可能時間をチェック
 */
function isStaffAvailable(
  staff: Staff,
  date: Date,
  startTime: string,
  endTime: string
): boolean {
  try {
    const availableTimes = JSON.parse(staff.availableTimes);
    const dayOfWeek = date.getDay();

    const availableForDay = availableTimes.find(
      (t: any) => t.dayOfWeek === dayOfWeek
    );

    if (!availableForDay) return false;

    const availStart = availableForDay.startTime;
    const availEnd = availableForDay.endTime;

    return startTime >= availStart && endTime <= availEnd;
  } catch {
    return false;
  }
}

/**
 * スケジュール最適化エンジン
 */
export class ScheduleOptimizer {
  /**
   * 利用者への訪問に最適なスタッフを選択
   */
  static selectBestStaff(
    client: Client,
    availableStaff: Staff[],
    date: Date,
    startTime: string,
    endTime: string,
    existingSchedules: Schedule[],
    constraints: OptimizationRequest['constraints']
  ): {
    staff: Staff;
    score: number;
    reasons: string[];
  } | null {
    const candidates: Array<{
      staff: Staff;
      score: number;
      reasons: string[];
    }> = [];

    for (const staff of availableStaff) {
      if (!staff.isActive) continue;

      // 勤務可能時間チェック
      if (!isStaffAvailable(staff, date, startTime, endTime)) {
        continue;
      }

      // 性別の希望チェック
      if (
        client.preferredStaffGender &&
        client.preferredStaffGender !== 'NO_PREFERENCE'
      ) {
        // スタッフの性別情報がないため、ここではスキップ
        // 実際の実装では Staff に gender フィールドを追加
      }

      let score = 0;
      const reasons: string[] = [];

      // 1. 相性スコア (30%)
      if (constraints.prioritizeCompatibility) {
        const compatScore = getCompatibilityScore(staff, client);
        score += compatScore * 0.3;
        if (compatScore >= 80) {
          reasons.push('利用者との相性が良好');
        }
      }

      // 2. スキルマッチング (30%)
      const skillScore = calculateSkillMatchScore(staff, client);
      score += skillScore * 0.3;
      if (skillScore >= 80) {
        reasons.push('必要なスキルを保有');
      }

      // 3. 移動距離 (20%)
      if (constraints.minimizeTravelTime && staff.baseLatitude && staff.baseLongitude) {
        const distance = calculateDistance(
          staff.baseLatitude,
          staff.baseLongitude,
          client.address.latitude || 0,
          client.address.longitude || 0
        );

        const distanceScore = Math.max(0, 100 - distance * 10); // 10km離れるごとに-100点
        score += distanceScore * 0.2;

        if (distance < 2) {
          reasons.push('移動距離が短い');
        }
      }

      // 4. 業務負荷の均等化 (20%)
      if (constraints.balanceWorkload) {
        const staffScheduleCount = existingSchedules.filter(
          (s) =>
            s.staffId === staff.id &&
            s.scheduledDate.toDateString() === date.toDateString() &&
            s.status !== 'CANCELLED'
        ).length;

        const workloadScore = Math.max(
          0,
          100 - (staffScheduleCount / staff.maxVisitsPerDay) * 100
        );
        score += workloadScore * 0.2;

        if (staffScheduleCount < staff.maxVisitsPerDay / 2) {
          reasons.push('業務負荷に余裕あり');
        }
      }

      candidates.push({ staff, score, reasons });
    }

    if (candidates.length === 0) return null;

    // スコアの高い順にソート
    candidates.sort((a, b) => b.score - a.score);

    return candidates[0];
  }

  /**
   * スケジュール全体を最適化
   */
  static async optimizeSchedules(
    request: OptimizationRequest,
    allStaff: Staff[],
    allClients: Client[],
    existingSchedules: Schedule[]
  ): Promise<OptimizationResult> {
    const optimizedSchedules: Schedule[] = [];
    const violations: any[] = [];

    // 既存の固定スケジュールを追加
    const fixedSchedules = existingSchedules.filter((s) =>
      request.existingSchedules?.includes(s.id)
    );
    optimizedSchedules.push(...fixedSchedules);

    // 対象利用者のリスト
    const targetClients = allClients.filter(
      (c) => request.clientIds.includes(c.id) && c.isActive
    );

    // 対象スタッフのリスト
    const targetStaff = allStaff.filter(
      (s) => request.staffIds.includes(s.id) && s.isActive
    );

    // 各利用者の希望訪問時間に基づいてスケジュールを生成
    for (const client of targetClients) {
      try {
        const preferredTimes = JSON.parse(client.preferredVisitTimes);
        const requiredCare = JSON.parse(client.requiredCare);

        for (const prefTime of preferredTimes) {
          // 希望時間帯からスタート時刻を決定
          let startTime = '09:00';
          if (prefTime.timeSlot === 'AFTERNOON') startTime = '14:00';
          if (prefTime.timeSlot === 'EVENING') startTime = '17:00';
          if (prefTime.specificTime) startTime = prefTime.specificTime;

          const endTime = this.calculateEndTime(startTime, 60); // 1時間を想定

          // 最適なスタッフを選択
          const bestMatch = this.selectBestStaff(
            client,
            targetStaff,
            request.date,
            startTime,
            endTime,
            [...optimizedSchedules, ...existingSchedules],
            request.constraints
          );

          if (!bestMatch) {
            violations.push({
              ruleType: 'REQUIRED_SKILL',
              severity: 'ERROR',
              message: `利用者 ${client.name} に割り当て可能なスタッフが見つかりません`,
            });
            continue;
          }

          // スケジュールを作成
          const schedule: Schedule = {
            id: `optimized-${Date.now()}-${Math.random()}`,
            clientId: client.id,
            staffId: bestMatch.staff.id,
            serviceType: requiredCare.includes('PHYSICAL_CARE')
              ? 'PHYSICAL_CARE'
              : 'HOUSEWORK_SUPPORT',
            serviceDuration: 'OVER_30MIN',
            scheduledDate: request.date,
            startTime,
            endTime,
            estimatedDurationMinutes: 60,
            status: 'SCHEDULED',
            additions: [],
            serviceDetails: requiredCare,
            isFirstVisit: false,
            requiresTwoStaff: false,
            ruleViolations: [],
            notes: `最適化により割り当て（スコア: ${bestMatch.score.toFixed(1)}）`,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          // ルール検証
          const staffData = {
            maxVisitsPerDay: bestMatch.staff.maxVisitsPerDay,
            skills: JSON.parse(bestMatch.staff.skills),
            isServiceProvider: bestMatch.staff.isServiceProvider,
          };

          const clientData = {
            requiredCare: JSON.parse(client.requiredCare),
            certificationValidUntil: client.certificationValidUntil,
          };

          const scheduleViolations = InsuranceRulesValidator.validateAllRules(
            schedule,
            [...optimizedSchedules, ...existingSchedules],
            staffData,
            clientData
          );

          schedule.ruleViolations = scheduleViolations;
          violations.push(...scheduleViolations);

          optimizedSchedules.push(schedule);
        }
      } catch (error) {
        console.error(`利用者 ${client.id} の最適化エラー:`, error);
      }
    }

    // メトリクスを計算
    const metrics = this.calculateMetrics(
      optimizedSchedules,
      allStaff,
      allClients
    );

    return {
      schedules: optimizedSchedules,
      score: this.calculateOverallScore(metrics),
      metrics: {
        ...metrics,
        violations,
      },
    };
  }

  /**
   * 終了時刻を計算
   */
  private static calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  }

  /**
   * メトリクスを計算
   */
  private static calculateMetrics(
    schedules: Schedule[],
    allStaff: Staff[],
    allClients: Client[]
  ) {
    let totalTravelTime = 0;
    let totalTravelDistance = 0;
    const staffWorkloads: { [key: string]: number } = {};
    let compatibilitySum = 0;

    for (const schedule of schedules) {
      // 移動時間・距離
      if (schedule.travelTimeFromPrevious) {
        totalTravelTime += schedule.travelTimeFromPrevious;
      }
      if (schedule.travelDistanceFromPrevious) {
        totalTravelDistance += schedule.travelDistanceFromPrevious;
      }

      // 業務量
      staffWorkloads[schedule.staffId] =
        (staffWorkloads[schedule.staffId] || 0) + 1;

      // 相性スコア
      const staff = allStaff.find((s) => s.id === schedule.staffId);
      const client = allClients.find((c) => c.id === schedule.clientId);
      if (staff && client) {
        compatibilitySum += getCompatibilityScore(staff, client);
      }
    }

    const workloadValues = Object.values(staffWorkloads);
    const averageWorkload =
      workloadValues.length > 0
        ? workloadValues.reduce((a, b) => a + b, 0) / workloadValues.length
        : 0;

    const workloadStandardDeviation =
      workloadValues.length > 0
        ? Math.sqrt(
            workloadValues
              .map((w) => Math.pow(w - averageWorkload, 2))
              .reduce((a, b) => a + b, 0) / workloadValues.length
          )
        : 0;

    return {
      totalTravelTime,
      totalTravelDistance,
      averageWorkload,
      workloadStandardDeviation,
      compatibilityScore: schedules.length > 0 ? compatibilitySum / schedules.length : 0,
    };
  }

  /**
   * 総合スコアを計算
   */
  private static calculateOverallScore(metrics: any): number {
    let score = 100;

    // 移動時間のペナルティ（1時間あたり-10点）
    score -= (metrics.totalTravelTime / 60) * 10;

    // 業務量のばらつきペナルティ（標準偏差あたり-5点）
    score -= metrics.workloadStandardDeviation * 5;

    // 相性スコアのボーナス
    score += (metrics.compatibilityScore - 50) * 0.2;

    return Math.max(0, Math.min(100, score));
  }
}
