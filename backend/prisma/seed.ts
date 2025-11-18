import { PrismaClient } from '@prisma/client';
import { addDays, format } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 データベースのシード開始...');

  // 既存データをクリア
  await prisma.schedule.deleteMany();
  await prisma.staffPerformance.deleteMany();
  await prisma.client.deleteMany();
  await prisma.staff.deleteMany();

  // サンプル職員データ
  const staff1 = await prisma.staff.create({
    data: {
      employeeNumber: 'S001',
      name: '山田 太郎',
      kanaName: 'ヤマダ タロウ',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      emergencyContact: '090-9876-5432',
      employmentType: 'FULL_TIME',
      qualifications: JSON.stringify(['CARE_WORKER', 'DEMENTIA_SPECIALIST']),
      skills: JSON.stringify([
        { skillId: 'DEMENTIA_CARE', proficiencyLevel: 5, experienceYears: 8 },
        { skillId: 'MEDICAL_CARE', proficiencyLevel: 4, experienceYears: 6 },
        { skillId: 'BATHING_ASSISTANCE', proficiencyLevel: 5, experienceYears: 8 },
      ]),
      availableTimes: JSON.stringify([
        { dayOfWeek: 1, startTime: '08:00', endTime: '17:00' },
        { dayOfWeek: 2, startTime: '08:00', endTime: '17:00' },
        { dayOfWeek: 3, startTime: '08:00', endTime: '17:00' },
        { dayOfWeek: 4, startTime: '08:00', endTime: '17:00' },
        { dayOfWeek: 5, startTime: '08:00', endTime: '17:00' },
      ]),
      isServiceProvider: true,
      maxVisitsPerDay: 6,
      transportationMethod: 'CAR',
      baseLatitude: 35.6812,
      baseLongitude: 139.7671,
      performanceScore: 85.0,
      isActive: true,
      hireDate: new Date('2015-04-01'),
      notes: 'ベテラン職員。認知症ケアが得意。',
    },
  });

  const staff2 = await prisma.staff.create({
    data: {
      employeeNumber: 'S002',
      name: '佐藤 花子',
      kanaName: 'サトウ ハナコ',
      email: 'sato@example.com',
      phone: '090-2345-6789',
      employmentType: 'FULL_TIME',
      qualifications: JSON.stringify(['BEGINNER_TRAINING', 'PRACTICAL_TRAINING']),
      skills: JSON.stringify([
        { skillId: 'HOUSEWORK', proficiencyLevel: 5, experienceYears: 5 },
        { skillId: 'MEAL_ASSISTANCE', proficiencyLevel: 4, experienceYears: 5 },
        { skillId: 'EXCRETION_CARE', proficiencyLevel: 4, experienceYears: 5 },
      ]),
      availableTimes: JSON.stringify([
        { dayOfWeek: 1, startTime: '09:00', endTime: '15:00' },
        { dayOfWeek: 2, startTime: '09:00', endTime: '15:00' },
        { dayOfWeek: 3, startTime: '09:00', endTime: '15:00' },
        { dayOfWeek: 4, startTime: '09:00', endTime: '15:00' },
        { dayOfWeek: 5, startTime: '09:00', endTime: '15:00' },
      ]),
      isServiceProvider: false,
      maxVisitsPerDay: 5,
      transportationMethod: 'BICYCLE',
      baseLatitude: 35.6895,
      baseLongitude: 139.6917,
      performanceScore: 78.0,
      isActive: true,
      hireDate: new Date('2018-06-01'),
      notes: '生活援助が得意。利用者からの評判が良い。',
    },
  });

  const staff3 = await prisma.staff.create({
    data: {
      employeeNumber: 'S003',
      name: '鈴木 一郎',
      kanaName: 'スズキ イチロウ',
      email: 'suzuki@example.com',
      phone: '090-3456-7890',
      employmentType: 'PART_TIME',
      qualifications: JSON.stringify(['CARE_WORKER']),
      skills: JSON.stringify([
        { skillId: 'TRANSFER_ASSISTANCE', proficiencyLevel: 5, experienceYears: 10 },
        { skillId: 'BATHING_ASSISTANCE', proficiencyLevel: 4, experienceYears: 10 },
        { skillId: 'MEDICAL_CARE', proficiencyLevel: 3, experienceYears: 7 },
      ]),
      availableTimes: JSON.stringify([
        { dayOfWeek: 1, startTime: '08:00', endTime: '12:00' },
        { dayOfWeek: 3, startTime: '08:00', endTime: '12:00' },
        { dayOfWeek: 5, startTime: '08:00', endTime: '12:00' },
      ]),
      isServiceProvider: false,
      maxVisitsPerDay: 4,
      transportationMethod: 'CAR',
      baseLatitude: 35.6762,
      baseLongitude: 139.6503,
      performanceScore: 82.0,
      isActive: true,
      hireDate: new Date('2013-09-01'),
      notes: '午前のみ勤務。力仕事が得意。',
    },
  });

  console.log('✅ 職員データ作成完了');

  // サンプル利用者データ
  const client1 = await prisma.client.create({
    data: {
      clientNumber: 'C001',
      name: '田中 良子',
      kanaName: 'タナカ ヨシコ',
      birthDate: new Date('1940-03-15'),
      gender: 'FEMALE',
      postalCode: '150-0001',
      prefecture: '東京都',
      city: '渋谷区',
      street: '神宮前1-2-3',
      building: 'グリーンマンション101',
      latitude: 35.6695,
      longitude: 139.7028,
      phone: '03-1234-5678',
      emergencyContactName: '田中 健太',
      emergencyContactRelation: '長男',
      emergencyContactPhone: '090-1111-2222',
      careLevel: 'CARE_2',
      requiredCare: JSON.stringify(['PHYSICAL_CARE', 'HOUSEWORK_SUPPORT', 'MEAL']),
      preferredVisitTimes: JSON.stringify([
        { dayOfWeek: 1, timeSlot: 'MORNING' },
        { dayOfWeek: 3, timeSlot: 'MORNING' },
        { dayOfWeek: 5, timeSlot: 'MORNING' },
      ]),
      specialNotes: '膝が悪く、階段の昇降に介助が必要',
      medicalConditions: JSON.stringify(['高血圧', '変形性膝関節症']),
      allergies: JSON.stringify(['そば']),
      preferredStaffGender: 'NO_PREFERENCE',
      staffCompatibility: JSON.stringify([
        { staffId: staff1.id, compatibilityScore: 90, notes: '信頼関係良好' },
      ]),
      contractStartDate: new Date('2023-01-01'),
      isActive: true,
      insuranceNumber: '1234567890',
      certificationValidUntil: new Date('2025-12-31'),
      serviceProviderId: staff1.id,
      notes: '毎週月・水・金の訪問を希望',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      clientNumber: 'C002',
      name: '佐々木 正男',
      kanaName: 'ササキ マサオ',
      birthDate: new Date('1935-07-20'),
      gender: 'MALE',
      postalCode: '150-0002',
      prefecture: '東京都',
      city: '渋谷区',
      street: '渋谷2-10-5',
      latitude: 35.6580,
      longitude: 139.7016,
      phone: '03-2345-6789',
      emergencyContactName: '佐々木 美咲',
      emergencyContactRelation: '長女',
      emergencyContactPhone: '090-3333-4444',
      careLevel: 'CARE_3',
      requiredCare: JSON.stringify(['PHYSICAL_CARE', 'DEMENTIA_SUPPORT', 'EXCRETION', 'MEAL']),
      preferredVisitTimes: JSON.stringify([
        { dayOfWeek: 2, timeSlot: 'MORNING' },
        { dayOfWeek: 4, timeSlot: 'MORNING' },
        { dayOfWeek: 6, timeSlot: 'MORNING' },
      ]),
      specialNotes: '認知症あり。服薬管理が必要',
      medicalConditions: JSON.stringify(['認知症', '糖尿病']),
      preferredStaffGender: 'NO_PREFERENCE',
      staffCompatibility: JSON.stringify([
        { staffId: staff1.id, compatibilityScore: 95, notes: '認知症ケアの実績あり' },
      ]),
      contractStartDate: new Date('2023-03-01'),
      isActive: true,
      insuranceNumber: '0987654321',
      certificationValidUntil: new Date('2025-12-31'),
      serviceProviderId: staff1.id,
      notes: '認知症専門のケアが必要',
    },
  });

  const client3 = await prisma.client.create({
    data: {
      clientNumber: 'C003',
      name: '高橋 春江',
      kanaName: 'タカハシ ハルエ',
      birthDate: new Date('1945-11-10'),
      gender: 'FEMALE',
      postalCode: '150-0013',
      prefecture: '東京都',
      city: '渋谷区',
      street: '恵比寿3-5-8',
      latitude: 35.6467,
      longitude: 139.7100,
      phone: '03-3456-7890',
      emergencyContactName: '高橋 誠',
      emergencyContactRelation: '夫',
      emergencyContactPhone: '090-5555-6666',
      careLevel: 'CARE_1',
      requiredCare: JSON.stringify(['HOUSEWORK_SUPPORT', 'GOING_OUT']),
      preferredVisitTimes: JSON.stringify([
        { dayOfWeek: 2, timeSlot: 'AFTERNOON' },
        { dayOfWeek: 5, timeSlot: 'AFTERNOON' },
      ]),
      specialNotes: '買い物同行と掃除を希望',
      medicalConditions: JSON.stringify(['腰痛']),
      preferredStaffGender: 'FEMALE',
      staffCompatibility: JSON.stringify([
        { staffId: staff2.id, compatibilityScore: 88, notes: '会話が弾む' },
      ]),
      contractStartDate: new Date('2023-05-01'),
      isActive: true,
      insuranceNumber: '1122334455',
      certificationValidUntil: new Date('2025-12-31'),
      serviceProviderId: staff1.id,
      notes: '生活援助中心',
    },
  });

  console.log('✅ 利用者データ作成完了');

  // サンプルスケジュールデータ（今週）
  const today = new Date();
  const monday = addDays(today, -today.getDay() + 1);

  // 月曜日
  await prisma.schedule.create({
    data: {
      clientId: client1.id,
      staffId: staff1.id,
      serviceType: 'PHYSICAL_CARE',
      serviceDuration: 'OVER_30MIN',
      scheduledDate: monday,
      startTime: '09:00',
      endTime: '10:00',
      estimatedDurationMinutes: 60,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['入浴介助', '着替え', '服薬確認']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  await prisma.schedule.create({
    data: {
      clientId: client3.id,
      staffId: staff2.id,
      serviceType: 'HOUSEWORK_SUPPORT',
      serviceDuration: 'OVER_1HOUR',
      scheduledDate: monday,
      startTime: '10:00',
      endTime: '11:30',
      estimatedDurationMinutes: 90,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['掃除', '洗濯', '買い物同行']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  // 水曜日
  await prisma.schedule.create({
    data: {
      clientId: client1.id,
      staffId: staff1.id,
      serviceType: 'PHYSICAL_CARE',
      serviceDuration: 'OVER_30MIN',
      scheduledDate: addDays(monday, 2),
      startTime: '09:00',
      endTime: '10:00',
      estimatedDurationMinutes: 60,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['入浴介助', '着替え', '服薬確認']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  await prisma.schedule.create({
    data: {
      clientId: client2.id,
      staffId: staff1.id,
      serviceType: 'PHYSICAL_CARE',
      serviceDuration: 'OVER_1HOUR',
      scheduledDate: addDays(monday, 2),
      startTime: '14:00',
      endTime: '15:30',
      estimatedDurationMinutes: 90,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['食事介助', '排泄介助', '見守り']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  // 金曜日
  await prisma.schedule.create({
    data: {
      clientId: client1.id,
      staffId: staff3.id,
      serviceType: 'PHYSICAL_CARE',
      serviceDuration: 'OVER_30MIN',
      scheduledDate: addDays(monday, 4),
      startTime: '09:00',
      endTime: '10:00',
      estimatedDurationMinutes: 60,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['入浴介助', '着替え']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  await prisma.schedule.create({
    data: {
      clientId: client3.id,
      staffId: staff2.id,
      serviceType: 'HOUSEWORK_SUPPORT',
      serviceDuration: 'OVER_1HOUR',
      scheduledDate: addDays(monday, 4),
      startTime: '14:00',
      endTime: '15:30',
      estimatedDurationMinutes: 90,
      status: 'SCHEDULED',
      additions: JSON.stringify([]),
      serviceDetails: JSON.stringify(['掃除', '洗濯']),
      isFirstVisit: false,
      requiresTwoStaff: false,
    },
  });

  console.log('✅ スケジュールデータ作成完了');

  console.log('🎉 シード完了！');
}

main()
  .catch((e) => {
    console.error('❌ シードエラー:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
