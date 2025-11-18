import { PrismaClient } from '@prisma/client';
import {
  Schedule,
  CreateScheduleRequest,
  UpdateScheduleRequest,
  OptimizationRequest,
  OptimizationResult,
  ReassignmentRequest,
  ReassignmentResult,
  DailyScheduleSummary,
} from '@care-scheduler/shared';
import { InsuranceRulesValidator } from '../utils/insurance-rules';
import { ScheduleOptimizer } from '../utils/optimization';
import { ReassignmentEngine } from '../utils/reassignment';
import { StaffService } from './staff.service';
import { ClientService } from './client.service';
import { startOfDay, endOfDay } from 'date-fns';

const prisma = new PrismaClient();

export class ScheduleService {
  private staffService = new StaffService();
  private clientService = new ClientService();

  /**
   * スケジュール一覧取得
   */
  async getAllSchedules(
    dateFrom?: Date,
    dateTo?: Date,
    staffId?: string,
    clientId?: string,
    status?: string
  ): Promise<Schedule[]> {
    const where: any = {};

    if (dateFrom || dateTo) {
      where.scheduledDate = {};
      if (dateFrom) where.scheduledDate.gte = startOfDay(dateFrom);
      if (dateTo) where.scheduledDate.lte = endOfDay(dateTo);
    }

    if (staffId) where.staffId = staffId;
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;

    const schedules = await prisma.schedule.findMany({
      where,
      orderBy: [{ scheduledDate: 'asc' }, { startTime: 'asc' }],
    });

    return schedules.map(this.mapToSchedule);
  }

  /**
   * スケジュールIDで取得
   */
  async getScheduleById(id: string): Promise<Schedule | null> {
    const schedule = await prisma.schedule.findUnique({
      where: { id },
    });

    return schedule ? this.mapToSchedule(schedule) : null;
  }

  /**
   * スケジュールを作成
   */
  async createSchedule(data: CreateScheduleRequest): Promise<Schedule> {
    // ルール検証
    const existingSchedules = await this.getAllSchedules(
      data.scheduledDate,
      data.scheduledDate
    );

    const staff = await this.staffService.getStaffById(data.staffId);
    const client = await this.clientService.getClientById(data.clientId);

    if (!staff || !client) {
      throw new Error('職員または利用者が見つかりません');
    }

    const violations = InsuranceRulesValidator.validateAllRules(
      data as Schedule,
      existingSchedules,
      {
        maxVisitsPerDay: staff.maxVisitsPerDay,
        skills: staff.skills,
        isServiceProvider: staff.isServiceProvider,
      },
      {
        requiredCare: client.requiredCare,
        certificationValidUntil: client.certificationValidUntil,
      }
    );

    // 初回加算の判定
    const isFirstVisit = InsuranceRulesValidator.isEligibleForFirstTimeAddition(
      data.clientId,
      existingSchedules
    );

    const schedule = await prisma.schedule.create({
      data: {
        clientId: data.clientId,
        staffId: data.staffId,
        serviceType: data.serviceType,
        serviceDuration: data.serviceDuration,
        scheduledDate: data.scheduledDate,
        startTime: data.startTime,
        endTime: data.endTime,
        estimatedDurationMinutes: data.estimatedDurationMinutes,
        status: data.status,
        additions: JSON.stringify(data.additions),
        serviceDetails: JSON.stringify(data.serviceDetails),
        specialInstructions: data.specialInstructions,
        travelTimeFromPrevious: data.travelTimeFromPrevious,
        travelDistanceFromPrevious: data.travelDistanceFromPrevious,
        ruleViolations: JSON.stringify(violations),
        isFirstVisit,
        requiresTwoStaff: data.requiresTwoStaff,
        secondStaffId: data.secondStaffId,
        notes: data.notes,
      },
    });

    return this.mapToSchedule(schedule);
  }

  /**
   * スケジュールを更新
   */
  async updateSchedule(id: string, data: UpdateScheduleRequest): Promise<Schedule> {
    const existing = await prisma.schedule.findUnique({ where: { id } });
    if (!existing) {
      throw new Error('スケジュールが見つかりません');
    }

    const updateData: any = {};

    if (data.staffId !== undefined) updateData.staffId = data.staffId;
    if (data.serviceType !== undefined) updateData.serviceType = data.serviceType;
    if (data.serviceDuration !== undefined)
      updateData.serviceDuration = data.serviceDuration;
    if (data.scheduledDate !== undefined)
      updateData.scheduledDate = data.scheduledDate;
    if (data.startTime !== undefined) updateData.startTime = data.startTime;
    if (data.endTime !== undefined) updateData.endTime = data.endTime;
    if (data.estimatedDurationMinutes !== undefined)
      updateData.estimatedDurationMinutes = data.estimatedDurationMinutes;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.additions !== undefined)
      updateData.additions = JSON.stringify(data.additions);
    if (data.serviceDetails !== undefined)
      updateData.serviceDetails = JSON.stringify(data.serviceDetails);
    if (data.specialInstructions !== undefined)
      updateData.specialInstructions = data.specialInstructions;
    if (data.notes !== undefined) updateData.notes = data.notes;

    // ルール再検証（staffId または時間が変更された場合）
    if (data.staffId || data.startTime || data.endTime) {
      const allSchedules = await this.getAllSchedules(
        existing.scheduledDate,
        existing.scheduledDate
      );

      const staff = await this.staffService.getStaffById(
        data.staffId || existing.staffId
      );
      const client = await this.clientService.getClientById(existing.clientId);

      if (staff && client) {
        const violations = InsuranceRulesValidator.validateAllRules(
          { ...this.mapToSchedule(existing), ...data } as Schedule,
          allSchedules.filter((s) => s.id !== id),
          {
            maxVisitsPerDay: staff.maxVisitsPerDay,
            skills: staff.skills,
            isServiceProvider: staff.isServiceProvider,
          },
          {
            requiredCare: client.requiredCare,
            certificationValidUntil: client.certificationValidUntil,
          }
        );

        updateData.ruleViolations = JSON.stringify(violations);
      }
    }

    const schedule = await prisma.schedule.update({
      where: { id },
      data: updateData,
    });

    return this.mapToSchedule(schedule);
  }

  /**
   * スケジュールを削除
   */
  async deleteSchedule(id: string): Promise<void> {
    await prisma.schedule.delete({
      where: { id },
    });
  }

  /**
   * スケジュール最適化
   */
  async optimizeSchedules(
    request: OptimizationRequest
  ): Promise<OptimizationResult> {
    const allStaff = await this.staffService.getAllStaff(true);
    const allClients = await this.clientService.getAllClients(true);
    const existingSchedules = await this.getAllSchedules(
      request.date,
      request.date
    );

    return ScheduleOptimizer.optimizeSchedules(
      request,
      allStaff,
      allClients,
      existingSchedules
    );
  }

  /**
   * 欠員時の再割り当て
   */
  async reassignSchedules(
    request: ReassignmentRequest
  ): Promise<ReassignmentResult> {
    const allStaff = await this.staffService.getAllStaff(true);
    const allClients = await this.clientService.getAllClients(true);
    const allSchedules = await this.getAllSchedules(
      request.date,
      request.date
    );

    const result = await ReassignmentEngine.handleAbsence(
      request,
      allStaff,
      allClients,
      allSchedules
    );

    // 自動割り当てされたスケジュールを更新
    for (const schedule of result.affectedSchedules) {
      await this.updateSchedule(schedule.id, {
        staffId: schedule.staffId,
        notes: schedule.notes,
      });
    }

    return result;
  }

  /**
   * 日次サマリーを取得
   */
  async getDailySummary(date: Date): Promise<DailyScheduleSummary> {
    const schedules = await this.getAllSchedules(date, date);
    const allStaff = await this.staffService.getAllStaff(true);

    const totalVisits = schedules.length;
    const completedVisits = schedules.filter(
      (s) => s.status === 'COMPLETED'
    ).length;
    const cancelledVisits = schedules.filter(
      (s) => s.status === 'CANCELLED' || s.status === 'EMERGENCY_CANCELLED'
    ).length;

    const staffUtilization = allStaff.map((staff) => {
      const staffSchedules = schedules.filter((s) => s.staffId === staff.id);
      const completed = staffSchedules.filter(
        (s) => s.status === 'COMPLETED'
      ).length;
      const totalHours = staffSchedules.reduce(
        (sum, s) => sum + s.estimatedDurationMinutes / 60,
        0
      );

      return {
        staffId: staff.id,
        staffName: staff.name,
        scheduledVisits: staffSchedules.length,
        completedVisits: completed,
        totalWorkingHours: totalHours,
      };
    });

    // すべてのスケジュールの違反を集約
    const violations = schedules.flatMap((s) => s.ruleViolations);

    return {
      date,
      totalVisits,
      completedVisits,
      cancelledVisits,
      staffUtilization,
      violations,
    };
  }

  /**
   * Prismaオブジェクトを共通型にマッピング
   */
  private mapToSchedule(schedule: any): Schedule {
    return {
      id: schedule.id,
      clientId: schedule.clientId,
      staffId: schedule.staffId,
      serviceType: schedule.serviceType,
      serviceDuration: schedule.serviceDuration,
      scheduledDate: schedule.scheduledDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      estimatedDurationMinutes: schedule.estimatedDurationMinutes,
      actualStartTime: schedule.actualStartTime,
      actualEndTime: schedule.actualEndTime,
      status: schedule.status,
      additions: JSON.parse(schedule.additions),
      serviceDetails: JSON.parse(schedule.serviceDetails),
      specialInstructions: schedule.specialInstructions,
      travelTimeFromPrevious: schedule.travelTimeFromPrevious,
      travelDistanceFromPrevious: schedule.travelDistanceFromPrevious,
      ruleViolations: JSON.parse(schedule.ruleViolations),
      serviceReport: schedule.serviceReport
        ? JSON.parse(schedule.serviceReport)
        : undefined,
      isFirstVisit: schedule.isFirstVisit,
      requiresTwoStaff: schedule.requiresTwoStaff,
      secondStaffId: schedule.secondStaffId,
      notes: schedule.notes,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    };
  }
}
