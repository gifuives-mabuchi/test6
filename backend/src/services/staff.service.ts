import { PrismaClient } from '@prisma/client';
import { Staff, CreateStaffRequest, UpdateStaffRequest } from '@care-scheduler/shared';

const prisma = new PrismaClient();

export class StaffService {
  /**
   * すべての職員を取得
   */
  async getAllStaff(activeOnly: boolean = false): Promise<Staff[]> {
    const staffList = await prisma.staff.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { employeeNumber: 'asc' },
    });

    return staffList.map(this.mapToStaff);
  }

  /**
   * 職員IDで取得
   */
  async getStaffById(id: string): Promise<Staff | null> {
    const staff = await prisma.staff.findUnique({
      where: { id },
    });

    return staff ? this.mapToStaff(staff) : null;
  }

  /**
   * 職員を作成
   */
  async createStaff(data: CreateStaffRequest): Promise<Staff> {
    const staff = await prisma.staff.create({
      data: {
        employeeNumber: data.employeeNumber,
        name: data.name,
        kanaName: data.kanaName,
        email: data.email,
        phone: data.phone,
        emergencyContact: data.emergencyContact,
        employmentType: data.employmentType,
        qualifications: JSON.stringify(data.qualifications),
        skills: JSON.stringify(data.skills),
        availableTimes: JSON.stringify(data.availableTimes),
        isServiceProvider: data.isServiceProvider,
        maxVisitsPerDay: data.maxVisitsPerDay,
        transportationMethod: data.transportationMethod,
        baseLatitude: data.baseLocation?.latitude,
        baseLongitude: data.baseLocation?.longitude,
        performanceScore: 50.0,
        isActive: data.isActive,
        hireDate: data.hireDate,
        notes: data.notes,
      },
    });

    return this.mapToStaff(staff);
  }

  /**
   * 職員を更新
   */
  async updateStaff(id: string, data: UpdateStaffRequest): Promise<Staff> {
    const updateData: any = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.kanaName !== undefined) updateData.kanaName = data.kanaName;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.emergencyContact !== undefined)
      updateData.emergencyContact = data.emergencyContact;
    if (data.employmentType !== undefined)
      updateData.employmentType = data.employmentType;
    if (data.qualifications !== undefined)
      updateData.qualifications = JSON.stringify(data.qualifications);
    if (data.skills !== undefined)
      updateData.skills = JSON.stringify(data.skills);
    if (data.availableTimes !== undefined)
      updateData.availableTimes = JSON.stringify(data.availableTimes);
    if (data.isServiceProvider !== undefined)
      updateData.isServiceProvider = data.isServiceProvider;
    if (data.maxVisitsPerDay !== undefined)
      updateData.maxVisitsPerDay = data.maxVisitsPerDay;
    if (data.transportationMethod !== undefined)
      updateData.transportationMethod = data.transportationMethod;
    if (data.baseLocation !== undefined) {
      updateData.baseLatitude = data.baseLocation.latitude;
      updateData.baseLongitude = data.baseLocation.longitude;
    }
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.notes !== undefined) updateData.notes = data.notes;

    const staff = await prisma.staff.update({
      where: { id },
      data: updateData,
    });

    return this.mapToStaff(staff);
  }

  /**
   * 職員を削除（論理削除）
   */
  async deleteStaff(id: string): Promise<void> {
    await prisma.staff.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * 職員のパフォーマンススコアを更新
   */
  async updatePerformanceScore(id: string, score: number): Promise<Staff> {
    const staff = await prisma.staff.update({
      where: { id },
      data: { performanceScore: score },
    });

    return this.mapToStaff(staff);
  }

  /**
   * 職員の分析データを取得
   */
  async getStaffAnalytics(id: string, dateFrom: Date, dateTo: Date) {
    const schedules = await prisma.schedule.findMany({
      where: {
        staffId: id,
        scheduledDate: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    const completed = schedules.filter((s) => s.status === 'COMPLETED').length;
    const cancelled = schedules.filter(
      (s) => s.status === 'CANCELLED' || s.status === 'EMERGENCY_CANCELLED'
    ).length;

    const totalWorkingHours = schedules
      .filter((s) => s.status === 'COMPLETED')
      .reduce((sum, s) => sum + s.estimatedDurationMinutes / 60, 0);

    return {
      totalVisits: schedules.length,
      completedVisits: completed,
      cancelledVisits: cancelled,
      completionRate: schedules.length > 0 ? (completed / schedules.length) * 100 : 0,
      totalWorkingHours,
      averageVisitsPerDay: schedules.length / Math.max(1, this.getDaysDiff(dateFrom, dateTo)),
    };
  }

  /**
   * Prismaオブジェクトを共通型にマッピング
   */
  private mapToStaff(staff: any): Staff {
    return {
      id: staff.id,
      employeeNumber: staff.employeeNumber,
      name: staff.name,
      kanaName: staff.kanaName,
      email: staff.email,
      phone: staff.phone,
      emergencyContact: staff.emergencyContact,
      employmentType: staff.employmentType,
      qualifications: JSON.parse(staff.qualifications),
      skills: JSON.parse(staff.skills),
      availableTimes: JSON.parse(staff.availableTimes),
      isServiceProvider: staff.isServiceProvider,
      maxVisitsPerDay: staff.maxVisitsPerDay,
      transportationMethod: staff.transportationMethod,
      baseLocation:
        staff.baseLatitude && staff.baseLongitude
          ? {
              latitude: staff.baseLatitude,
              longitude: staff.baseLongitude,
            }
          : undefined,
      performanceScore: staff.performanceScore,
      isActive: staff.isActive,
      hireDate: staff.hireDate,
      notes: staff.notes,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt,
    };
  }

  private getDaysDiff(date1: Date, date2: Date): number {
    const diff = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}
