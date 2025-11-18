import {
  Schedule,
  Staff,
  Client,
  ReassignmentRequest,
  ReassignmentResult,
  ReassignmentCandidate,
} from '@care-scheduler/shared';
import { ScheduleOptimizer } from './optimization';
import { InsuranceRulesValidator } from './insurance-rules';

/**
 * 欠員時の再割り当てエンジン
 */
export class ReassignmentEngine {
  /**
   * 欠員が発生した際のスケジュール再割り当て
   */
  static async handleAbsence(
    request: ReassignmentRequest,
    allStaff: Staff[],
    allClients: Client[],
    allSchedules: Schedule[]
  ): Promise<ReassignmentResult> {
    // 欠員となったスタッフのスケジュールを取得
    const affectedSchedules = allSchedules.filter(
      (s) =>
        s.staffId === request.absentStaffId &&
        s.scheduledDate.toDateString() === request.date.toDateString() &&
        (s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS')
    );

    if (affectedSchedules.length === 0) {
      return {
        affectedSchedules: [],
        candidates: [],
        autoAssignedCount: 0,
        manualReviewCount: 0,
        impossibleCount: 0,
      };
    }

    const candidates: ReassignmentCandidate[] = [];
    const updatedSchedules: Schedule[] = [];
    let autoAssignedCount = 0;
    let manualReviewCount = 0;
    let impossibleCount = 0;

    // 緊急度に応じてスケジュールをソート
    const sortedSchedules = this.sortByUrgency(
      affectedSchedules,
      request.urgency,
      allClients
    );

    for (const schedule of sortedSchedules) {
      const client = allClients.find((c) => c.id === schedule.clientId);
      if (!client) continue;

      // 代替候補スタッフを検索
      const candidateStaff = this.findAlternativeStaff(
        schedule,
        client,
        allStaff,
        allSchedules,
        request.absentStaffId
      );

      if (candidateStaff.length === 0) {
        impossibleCount++;
        continue;
      }

      // 最適な候補を選択
      const bestCandidate = candidateStaff[0];

      const candidate: ReassignmentCandidate = {
        scheduleId: schedule.id,
        originalStaffId: request.absentStaffId,
        candidateStaffId: bestCandidate.staff.id,
        candidateStaffName: bestCandidate.staff.name,
        feasibilityScore: bestCandidate.score,
        reasons: bestCandidate.reasons,
        concerns: bestCandidate.concerns,
        requiredAdjustments: bestCandidate.adjustments,
      };

      candidates.push(candidate);

      // 実現可能性スコアが80以上の場合は自動割り当て
      if (bestCandidate.score >= 80 && bestCandidate.adjustments.length === 0) {
        const updatedSchedule = {
          ...schedule,
          staffId: bestCandidate.staff.id,
          notes: `${schedule.notes || ''}\n[再割り当て] ${
            request.reason
          } により ${bestCandidate.staff.name} に変更`,
          updatedAt: new Date(),
        };
        updatedSchedules.push(updatedSchedule);
        autoAssignedCount++;
      } else {
        manualReviewCount++;
      }
    }

    return {
      affectedSchedules: updatedSchedules,
      candidates,
      autoAssignedCount,
      manualReviewCount,
      impossibleCount,
    };
  }

  /**
   * 緊急度に応じてスケジュールをソート
   */
  private static sortByUrgency(
    schedules: Schedule[],
    urgency: string,
    clients: Client[]
  ): Schedule[] {
    return schedules.sort((a, b) => {
      const clientA = clients.find((c) => c.id === a.clientId);
      const clientB = clients.find((c) => c.id === b.clientId);

      // 介護度の高い利用者を優先
      const careLevelPriority: { [key: string]: number } = {
        CARE_5: 7,
        CARE_4: 6,
        CARE_3: 5,
        CARE_2: 4,
        CARE_1: 3,
        SUPPORT_2: 2,
        SUPPORT_1: 1,
      };

      const priorityA = careLevelPriority[clientA?.careLevel || ''] || 0;
      const priorityB = careLevelPriority[clientB?.careLevel || ''] || 0;

      if (priorityA !== priorityB) {
        return priorityB - priorityA;
      }

      // 時間の早い順
      return a.startTime.localeCompare(b.startTime);
    });
  }

  /**
   * 代替候補スタッフを検索
   */
  private static findAlternativeStaff(
    schedule: Schedule,
    client: Client,
    allStaff: Staff[],
    allSchedules: Schedule[],
    absentStaffId: string
  ): Array<{
    staff: Staff;
    score: number;
    reasons: string[];
    concerns: string[];
    adjustments: any[];
  }> {
    const candidates: Array<{
      staff: Staff;
      score: number;
      reasons: string[];
      concerns: string[];
      adjustments: any[];
    }> = [];

    for (const staff of allStaff) {
      if (!staff.isActive || staff.id === absentStaffId) continue;

      const evaluation = this.evaluateStaffForReassignment(
        staff,
        schedule,
        client,
        allSchedules
      );

      if (evaluation.score > 0) {
        candidates.push({
          staff,
          ...evaluation,
        });
      }
    }

    // スコアの高い順にソート
    return candidates.sort((a, b) => b.score - a.score);
  }

  /**
   * スタッフの再割り当て適性を評価
   */
  private static evaluateStaffForReassignment(
    staff: Staff,
    schedule: Schedule,
    client: Client,
    allSchedules: Schedule[]
  ): {
    score: number;
    reasons: string[];
    concerns: string[];
    adjustments: any[];
  } {
    let score = 100;
    const reasons: string[] = [];
    const concerns: string[] = [];
    const adjustments: any[] = [];

    try {
      const staffSkills = JSON.parse(staff.skills);
      const requiredCare = JSON.parse(client.requiredCare);
      const staffCompatibility = JSON.parse(client.staffCompatibility);

      // 1. スキルマッチング (40点)
      const skillMap: { [key: string]: string[] } = {
        DEMENTIA_SUPPORT: ['DEMENTIA_CARE'],
        MEDICAL_CARE: ['MEDICAL_CARE'],
        BATHING: ['BATHING_ASSISTANCE'],
        EXCRETION: ['EXCRETION_CARE'],
        MEAL: ['MEAL_ASSISTANCE'],
        TRANSFER: ['TRANSFER_ASSISTANCE'],
      };

      let hasAllSkills = true;
      for (const care of requiredCare) {
        const requiredSkills = skillMap[care] || [];
        for (const skillId of requiredSkills) {
          const hasSkill = staffSkills.some((s: any) => s.skillId === skillId);
          if (!hasSkill) {
            hasAllSkills = false;
            concerns.push(`${skillId} のスキルが不足`);
            score -= 15;
          } else {
            const skill = staffSkills.find((s: any) => s.skillId === skillId);
            if (skill.proficiencyLevel >= 4) {
              reasons.push(`${skillId} の習熟度が高い`);
            }
          }
        }
      }

      if (hasAllSkills) {
        reasons.push('必要なスキルをすべて保有');
      }

      // 2. 勤務可能時間チェック (30点)
      const availableTimes = JSON.parse(staff.availableTimes);
      const dayOfWeek = schedule.scheduledDate.getDay();
      const availableForDay = availableTimes.find(
        (t: any) => t.dayOfWeek === dayOfWeek
      );

      if (!availableForDay) {
        concerns.push('勤務日ではない');
        score -= 30;
      } else {
        const availStart = availableForDay.startTime;
        const availEnd = availableForDay.endTime;

        if (
          schedule.startTime < availStart ||
          schedule.endTime > availEnd
        ) {
          concerns.push('勤務可能時間外');
          score -= 20;

          // 時間調整の提案
          adjustments.push({
            scheduleId: schedule.id,
            currentTime: `${schedule.startTime}-${schedule.endTime}`,
            suggestedTime: `${availStart}-${this.addMinutes(availStart, schedule.estimatedDurationMinutes)}`,
            reason: '勤務可能時間に合わせて調整',
          });
        } else {
          reasons.push('勤務可能時間内');
        }
      }

      // 3. スケジュールの空き状況 (20点)
      const staffSchedules = allSchedules.filter(
        (s) =>
          s.staffId === staff.id &&
          s.scheduledDate.toDateString() ===
            schedule.scheduledDate.toDateString() &&
          s.status !== 'CANCELLED'
      );

      let hasConflict = false;
      for (const existing of staffSchedules) {
        if (
          (schedule.startTime >= existing.startTime &&
            schedule.startTime < existing.endTime) ||
          (schedule.endTime > existing.startTime &&
            schedule.endTime <= existing.endTime)
        ) {
          hasConflict = true;
          concerns.push(
            `${existing.startTime}-${existing.endTime} と時間が重複`
          );
          score -= 25;

          // 時間調整の提案
          adjustments.push({
            scheduleId: schedule.id,
            currentTime: `${schedule.startTime}-${schedule.endTime}`,
            suggestedTime: `${existing.endTime}-${this.addMinutes(existing.endTime, schedule.estimatedDurationMinutes)}`,
            reason: '既存のスケジュールとの重複回避',
          });
        }
      }

      if (!hasConflict) {
        reasons.push('スケジュールに空きあり');
      }

      // 最大訪問件数チェック
      if (staffSchedules.length >= staff.maxVisitsPerDay) {
        concerns.push('最大訪問件数に達している');
        score -= 20;
      } else if (staffSchedules.length < staff.maxVisitsPerDay / 2) {
        reasons.push('業務負荷に余裕あり');
      }

      // 4. 利用者との相性 (10点)
      const compatibility = staffCompatibility.find(
        (c: any) => c.staffId === staff.id
      );
      if (compatibility) {
        if (compatibility.compatibilityScore >= 80) {
          reasons.push('利用者との相性が良好');
          score += 5;
        } else if (compatibility.compatibilityScore < 50) {
          concerns.push('利用者との相性が低い');
          score -= 10;
        }
      }

      // 5. パフォーマンススコア (ボーナス)
      if (staff.performanceScore >= 80) {
        reasons.push('パフォーマンスが高い');
        score += 5;
      }

    } catch (error) {
      console.error('評価エラー:', error);
      score = 0;
      concerns.push('評価処理エラー');
    }

    return {
      score: Math.max(0, Math.min(100, score)),
      reasons,
      concerns,
      adjustments,
    };
  }

  /**
   * 時刻に分を追加
   */
  private static addMinutes(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
  }
}
