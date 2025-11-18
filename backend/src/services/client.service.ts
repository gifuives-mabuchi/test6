import { PrismaClient } from '@prisma/client';
import { Client, CreateClientRequest, UpdateClientRequest } from '@care-scheduler/shared';
import { differenceInYears } from 'date-fns';

const prisma = new PrismaClient();

export class ClientService {
  /**
   * すべての利用者を取得
   */
  async getAllClients(activeOnly: boolean = false): Promise<Client[]> {
    const clients = await prisma.client.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { clientNumber: 'asc' },
    });

    return clients.map(this.mapToClient);
  }

  /**
   * 利用者IDで取得
   */
  async getClientById(id: string): Promise<Client | null> {
    const client = await prisma.client.findUnique({
      where: { id },
    });

    return client ? this.mapToClient(client) : null;
  }

  /**
   * 利用者を作成
   */
  async createClient(data: CreateClientRequest): Promise<Client> {
    const client = await prisma.client.create({
      data: {
        clientNumber: data.clientNumber,
        name: data.name,
        kanaName: data.kanaName,
        birthDate: data.birthDate,
        gender: data.gender,
        postalCode: data.address.postalCode,
        prefecture: data.address.prefecture,
        city: data.address.city,
        street: data.address.street,
        building: data.address.building,
        latitude: data.address.latitude,
        longitude: data.address.longitude,
        phone: data.phone,
        emergencyContactName: data.emergencyContact.name,
        emergencyContactRelation: data.emergencyContact.relationship,
        emergencyContactPhone: data.emergencyContact.phone,
        careLevel: data.careLevel,
        requiredCare: JSON.stringify(data.requiredCare),
        preferredVisitTimes: JSON.stringify(data.preferredVisitTimes),
        specialNotes: data.specialNotes,
        medicalConditions: data.medicalConditions
          ? JSON.stringify(data.medicalConditions)
          : null,
        allergies: data.allergies ? JSON.stringify(data.allergies) : null,
        preferredStaffGender: data.preferredStaffGender,
        staffCompatibility: JSON.stringify(data.staffCompatibility),
        contractStartDate: data.contractStartDate,
        contractEndDate: data.contractEndDate,
        isActive: data.isActive,
        insuranceNumber: data.insuranceNumber,
        certificationValidUntil: data.certificationValidUntil,
        serviceProviderId: data.serviceProvider,
        notes: data.notes,
      },
    });

    return this.mapToClient(client);
  }

  /**
   * 利用者を更新
   */
  async updateClient(id: string, data: UpdateClientRequest): Promise<Client> {
    const updateData: any = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.kanaName !== undefined) updateData.kanaName = data.kanaName;
    if (data.birthDate !== undefined) updateData.birthDate = data.birthDate;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.address !== undefined) {
      updateData.postalCode = data.address.postalCode;
      updateData.prefecture = data.address.prefecture;
      updateData.city = data.address.city;
      updateData.street = data.address.street;
      updateData.building = data.address.building;
      updateData.latitude = data.address.latitude;
      updateData.longitude = data.address.longitude;
    }
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.emergencyContact !== undefined) {
      updateData.emergencyContactName = data.emergencyContact.name;
      updateData.emergencyContactRelation = data.emergencyContact.relationship;
      updateData.emergencyContactPhone = data.emergencyContact.phone;
    }
    if (data.careLevel !== undefined) updateData.careLevel = data.careLevel;
    if (data.requiredCare !== undefined)
      updateData.requiredCare = JSON.stringify(data.requiredCare);
    if (data.preferredVisitTimes !== undefined)
      updateData.preferredVisitTimes = JSON.stringify(data.preferredVisitTimes);
    if (data.specialNotes !== undefined) updateData.specialNotes = data.specialNotes;
    if (data.medicalConditions !== undefined)
      updateData.medicalConditions = JSON.stringify(data.medicalConditions);
    if (data.allergies !== undefined)
      updateData.allergies = JSON.stringify(data.allergies);
    if (data.preferredStaffGender !== undefined)
      updateData.preferredStaffGender = data.preferredStaffGender;
    if (data.staffCompatibility !== undefined)
      updateData.staffCompatibility = JSON.stringify(data.staffCompatibility);
    if (data.contractStartDate !== undefined)
      updateData.contractStartDate = data.contractStartDate;
    if (data.contractEndDate !== undefined)
      updateData.contractEndDate = data.contractEndDate;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.insuranceNumber !== undefined)
      updateData.insuranceNumber = data.insuranceNumber;
    if (data.certificationValidUntil !== undefined)
      updateData.certificationValidUntil = data.certificationValidUntil;
    if (data.serviceProvider !== undefined)
      updateData.serviceProviderId = data.serviceProvider;
    if (data.notes !== undefined) updateData.notes = data.notes;

    const client = await prisma.client.update({
      where: { id },
      data: updateData,
    });

    return this.mapToClient(client);
  }

  /**
   * 利用者を削除（論理削除）
   */
  async deleteClient(id: string): Promise<void> {
    await prisma.client.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * 介護度別の利用者数を取得
   */
  async getClientStatsByCareLevel() {
    const clients = await prisma.client.findMany({
      where: { isActive: true },
    });

    const stats: { [key: string]: number } = {};
    clients.forEach((client) => {
      stats[client.careLevel] = (stats[client.careLevel] || 0) + 1;
    });

    return stats;
  }

  /**
   * Prismaオブジェクトを共通型にマッピング
   */
  private mapToClient(client: any): Client {
    const age = differenceInYears(new Date(), client.birthDate);

    return {
      id: client.id,
      clientNumber: client.clientNumber,
      name: client.name,
      kanaName: client.kanaName,
      birthDate: client.birthDate,
      age,
      gender: client.gender,
      address: {
        postalCode: client.postalCode,
        prefecture: client.prefecture,
        city: client.city,
        street: client.street,
        building: client.building,
        latitude: client.latitude,
        longitude: client.longitude,
      },
      phone: client.phone,
      emergencyContact: {
        name: client.emergencyContactName,
        relationship: client.emergencyContactRelation,
        phone: client.emergencyContactPhone,
      },
      careLevel: client.careLevel,
      requiredCare: JSON.parse(client.requiredCare),
      preferredVisitTimes: JSON.parse(client.preferredVisitTimes),
      specialNotes: client.specialNotes,
      medicalConditions: client.medicalConditions
        ? JSON.parse(client.medicalConditions)
        : undefined,
      allergies: client.allergies ? JSON.parse(client.allergies) : undefined,
      preferredStaffGender: client.preferredStaffGender,
      staffCompatibility: JSON.parse(client.staffCompatibility),
      contractStartDate: client.contractStartDate,
      contractEndDate: client.contractEndDate,
      isActive: client.isActive,
      insuranceNumber: client.insuranceNumber,
      certificationValidUntil: client.certificationValidUntil,
      serviceProvider: client.serviceProviderId,
      notes: client.notes,
      createdAt: client.createdAt,
      updatedAt: client.updatedAt,
    };
  }
}
