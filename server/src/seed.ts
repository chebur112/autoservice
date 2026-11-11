import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { existsSync } from 'fs';
import { copyFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { Sequelize } from 'sequelize-typescript';
import { Transaction } from 'sequelize';
import { AppModule } from './app.module';
import { UPLOADS_DIR } from './common/utils/files';
import { BookingStatus } from './common/enums/booking-status.enum';
import { OrderStatus } from './common/enums/order-status.enum';
import { Role } from './common/enums/role.enum';
import { calcTotal, PricedItem } from './orders/order-total.util';
import {
  Booking,
  Car,
  OrderPart,
  OrderPhoto,
  OrderServiceItem,
  OrderStatusHistory,
  Part,
  ServiceItem,
  User,
  WorkOrder,
} from './models';

const SEED_USERS = [
  { username: 'admin', password: 'admin123', role: Role.ADMIN, firstname: 'Алексей', lastname: 'Смирнов', middlename: 'Иванович', phone: '+79140000001' },
  { username: 'receptionist', password: 'reception123', role: Role.RECEPTIONIST, firstname: 'Ольга', lastname: 'Петрова', middlename: 'Сергеевна', phone: '+79140000002' },
  { username: 'master1', password: 'master123', role: Role.MASTER, firstname: 'Игорь', lastname: 'Кузнецов', middlename: 'Павлович', phone: '+79140000003' },
  { username: 'master2', password: 'master123', role: Role.MASTER, firstname: 'Денис', lastname: 'Волков', middlename: null, phone: '+79140000004' },
  { username: 'client1', password: 'client123', role: Role.CLIENT, firstname: 'Мария', lastname: 'Соколова', middlename: 'Андреевна', phone: '+79140000005' },
  { username: 'client2', password: 'client123', role: Role.CLIENT, firstname: 'Николай', lastname: 'Попов', middlename: 'Викторович', phone: '+79140000006' },
  { username: 'client3', password: 'client123', role: Role.CLIENT, firstname: 'Анна', lastname: 'Лебедева', middlename: null, phone: '+79140000007' },
];

const SEED_CARS = [
  { owner: 'client1', brand: 'Toyota', model: 'Camry', year: 2018, plate: 'А123ВС38', vin: 'JTNBE40K503123456' },
  { owner: 'client1', brand: 'Lada', model: 'Vesta', year: 2021, plate: 'В456ЕК38', vin: 'XTAGFK110M1234567' },
  { owner: 'client2', brand: 'Hyundai', model: 'Solaris', year: 2019, plate: 'Е789КМ38', vin: 'Z94CT41DBKR123456' },
  { owner: 'client2', brand: 'Kia', model: 'Rio', year: 2020, plate: 'К012МН38', vin: null },
  { owner: 'client3', brand: 'Skoda', model: 'Octavia', year: 2017, plate: 'М345НО38', vin: 'XW8AN2NE7HH123456' },
];

const SEED_SERVICES = [
  { name: 'Компьютерная диагностика', price: '1500.00', norm_hours: '0.5', is_active: true },
  { name: 'Замена моторного масла', price: '900.00', norm_hours: '0.5', is_active: true },
  { name: 'Замена масляного фильтра', price: '300.00', norm_hours: '0.2', is_active: true },
  { name: 'Замена передних тормозных колодок', price: '1800.00', norm_hours: '1.0', is_active: true },
  { name: 'Замена задних тормозных колодок', price: '2200.00', norm_hours: '1.2', is_active: true },
  { name: 'Замена свечей зажигания', price: '1200.00', norm_hours: '0.7', is_active: true },
  { name: 'Замена воздушного фильтра', price: '250.00', norm_hours: '0.1', is_active: true },
  { name: 'Замена амортизатора', price: '2750.50', norm_hours: '1.5', is_active: true },
  { name: 'Развал-схождение', price: '2500.00', norm_hours: '1.0', is_active: true },
  { name: 'Замена ремня ГРМ', price: '6500.00', norm_hours: '3.5', is_active: true },
  { name: 'Шиномонтаж (1 колесо)', price: '600.00', norm_hours: '0.3', is_active: true },
  { name: 'Заправка кондиционера', price: '3000.00', norm_hours: null, is_active: false },
];

const SEED_PARTS = [
  { name: 'Масло моторное 5W-30, 4 л', article: 'OIL-5W30-4', price: '3200.00', count: 20, is_active: true },
  { name: 'Масляный фильтр', article: 'FLT-OIL-01', price: '650.50', count: 30, is_active: true },
  { name: 'Воздушный фильтр', article: 'FLT-AIR-01', price: '890.00', count: 15, is_active: true },
  { name: 'Салонный фильтр', article: 'FLT-CAB-01', price: '720.00', count: 12, is_active: true },
  { name: 'Колодки тормозные передние', article: 'BRK-FR-01', price: '2890.90', count: 10, is_active: true },
  { name: 'Колодки тормозные задние', article: 'BRK-RR-01', price: '2340.00', count: 8, is_active: true },
  { name: 'Диск тормозной передний', article: 'BRK-DSC-01', price: '4100.00', count: 6, is_active: true },
  { name: 'Свеча зажигания', article: 'SPK-01', price: '480.25', count: 40, is_active: true },
  { name: 'Амортизатор передний', article: 'SHK-FR-01', price: '5600.00', count: 4, is_active: true },
  { name: 'Ремень ГРМ', article: 'TMG-BLT-01', price: '3450.00', count: 5, is_active: true },
  { name: 'Ролик натяжной ГРМ', article: 'TMG-RLR-01', price: '1950.00', count: 5, is_active: true },
  { name: 'Аккумулятор 60 А·ч', article: 'BAT-60', price: '7900.00', count: 3, is_active: true },
  { name: 'Лампа H7', article: 'LMP-H7', price: '390.00', count: 25, is_active: true },
  { name: 'Щётка стеклоочистителя', article: 'WPR-01', price: '850.00', count: 18, is_active: true },
  { name: 'Антифриз G12, 5 л', article: 'CLT-G12-5', price: '1450.00', count: 0, is_active: true },
  { name: 'Рычаг подвески передний', article: 'ARM-FR-01', price: '6200.00', count: 0, is_active: true },
  { name: 'Масло трансмиссионное 75W-90', article: 'OIL-75W90', price: '1250.00', count: 7, is_active: false },
  { name: 'Лампа H4 (снята с продажи)', article: 'LMP-H4', price: '310.00', count: 0, is_active: false },
];

interface SeedOrderItem {
  key: string;
  quantity: number;
  price?: string;
}

interface SeedOrder {
  plate: string;
  master: string;
  author: string;
  complaint: string;
  mileage: number;
  diagnosis?: string;
  cancelReason?: string;
  status: OrderStatus;
  daysAgo: number;
  linkConfirmedBooking?: boolean;
  services: SeedOrderItem[];
  parts: SeedOrderItem[];
  history: { status: OrderStatus; by: string }[];
  photos: string[];
}

const SEED_ORDERS: SeedOrder[] = [
  {
    plate: 'А123ВС38',
    master: 'master1',
    author: 'receptionist',
    complaint: 'Посторонний шум в двигателе на холодную',
    mileage: 84500,
    status: OrderStatus.ACCEPTED,
    daysAgo: 1,
    linkConfirmedBooking: true,
    services: [],
    parts: [],
    history: [],
    photos: [],
  },
  {
    plate: 'В456ЕК38',
    master: 'master1',
    author: 'receptionist',
    complaint: 'Скрип при торможении',
    mileage: 41200,
    status: OrderStatus.DIAGNOSTICS,
    daysAgo: 2,
    services: [{ key: 'Замена передних тормозных колодок', quantity: 1 }],
    parts: [{ key: 'BRK-FR-01', quantity: 1 }],
    history: [{ status: OrderStatus.DIAGNOSTICS, by: 'master1' }],
    photos: ['brake-pads.jpg'],
  },
  {
    plate: 'Е789КМ38',
    master: 'master2',
    author: 'receptionist',
    complaint: 'Плановое ТО, замена масла и фильтров',
    mileage: 60150,
    diagnosis: 'Подошёл срок планового ТО: масло потемнело, воздушный фильтр забит. Рекомендуем замену масла и обоих фильтров.',
    status: OrderStatus.APPROVAL,
    daysAgo: 3,
    services: [
      { key: 'Замена моторного масла', quantity: 1 },
      { key: 'Замена масляного фильтра', quantity: 1 },
      { key: 'Замена воздушного фильтра', quantity: 1 },
    ],
    parts: [
      { key: 'OIL-5W30-4', quantity: 1 },
      { key: 'FLT-OIL-01', quantity: 1 },
      { key: 'FLT-AIR-01', quantity: 1 },
    ],
    history: [
      { status: OrderStatus.DIAGNOSTICS, by: 'master2' },
      { status: OrderStatus.APPROVAL, by: 'master2' },
    ],
    photos: [],
  },
  {
    plate: 'К012МН38',
    master: 'master1',
    author: 'admin',
    complaint: 'Двигатель троит, плавают обороты',
    mileage: 72300,
    diagnosis: 'Пропуски зажигания во втором цилиндре, свечи с нагаром. Нужна замена комплекта свечей.',
    status: OrderStatus.IN_WORK,
    daysAgo: 5,
    services: [
      { key: 'Компьютерная диагностика', quantity: 1 },
      { key: 'Замена свечей зажигания', quantity: 1 },
    ],
    parts: [{ key: 'SPK-01', quantity: 4 }],
    history: [
      { status: OrderStatus.DIAGNOSTICS, by: 'master1' },
      { status: OrderStatus.APPROVAL, by: 'master1' },
      { status: OrderStatus.IN_WORK, by: 'client2' },
    ],
    photos: [],
  },
  {
    plate: 'М345НО38',
    master: 'master2',
    author: 'receptionist',
    complaint: 'Стук в передней подвеске',
    mileage: 118900,
    diagnosis: 'Оба передних амортизатора потекли, на неровностях слышен стук. Замена пары и развал-схождение.',
    status: OrderStatus.READY,
    daysAgo: 7,
    services: [
      { key: 'Замена амортизатора', quantity: 2 },
      { key: 'Развал-схождение', quantity: 1 },
    ],
    parts: [{ key: 'SHK-FR-01', quantity: 2 }],
    history: [
      { status: OrderStatus.DIAGNOSTICS, by: 'master2' },
      { status: OrderStatus.APPROVAL, by: 'master2' },
      { status: OrderStatus.IN_WORK, by: 'client3' },
      { status: OrderStatus.READY, by: 'master2' },
    ],
    photos: ['shock-absorber.jpg'],
  },
  {
    plate: 'А123ВС38',
    master: 'master1',
    author: 'receptionist',
    complaint: 'Замена ремня ГРМ по регламенту',
    mileage: 120400,
    diagnosis: 'Пробег ремня ГРМ 120 тыс. км, на ремне трещины. Замена ремня и натяжного ролика.',
    status: OrderStatus.ISSUED,
    daysAgo: 30,
    services: [{ key: 'Замена ремня ГРМ', quantity: 1, price: '6000.00' }],
    parts: [
      { key: 'TMG-BLT-01', quantity: 1, price: '3200.00' },
      { key: 'TMG-RLR-01', quantity: 1, price: '1800.00' },
    ],
    history: [
      { status: OrderStatus.DIAGNOSTICS, by: 'master1' },
      { status: OrderStatus.APPROVAL, by: 'master1' },
      { status: OrderStatus.IN_WORK, by: 'client1' },
      { status: OrderStatus.READY, by: 'master1' },
      { status: OrderStatus.ISSUED, by: 'receptionist' },
    ],
    photos: [],
  },
  {
    plate: 'Е789КМ38',
    master: 'master2',
    author: 'receptionist',
    complaint: 'Замена аккумулятора',
    mileage: 60900,
    diagnosis: 'Аккумулятор не держит заряд, остаточная ёмкость около 40 %. Рекомендуем замену.',
    cancelReason: 'Клиент отказался: решил заменить аккумулятор самостоятельно',
    status: OrderStatus.CANCELLED,
    daysAgo: 10,
    services: [{ key: 'Компьютерная диагностика', quantity: 1 }],
    parts: [{ key: 'BAT-60', quantity: 1 }],
    history: [
      { status: OrderStatus.DIAGNOSTICS, by: 'master2' },
      { status: OrderStatus.APPROVAL, by: 'master2' },
      { status: OrderStatus.CANCELLED, by: 'client2' },
    ],
    photos: [],
  },
];

const HOUR_MS = 60 * 60 * 1000;

const SEED_IMAGES_DIR = join(__dirname, '..', 'seed-images');

async function attachPartImages(parts: Part[], transaction: Transaction) {
  await mkdir(join(UPLOADS_DIR, 'parts'), { recursive: true });
  for (const part of parts) {
    const source = join(SEED_IMAGES_DIR, `${part.article}.jpg`);
    if (!existsSync(source)) {
      continue;
    }
    const fileName = `seed-${part.article}.jpg`;
    await copyFile(source, join(UPLOADS_DIR, 'parts', fileName));
    await part.update({ url_image: `/uploads/parts/${fileName}` }, { transaction });
  }
}

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * HOUR_MS);
}

async function createUsers(transaction: Transaction) {
  const usersByName = new Map<string, User>();
  for (const { password, ...data } of SEED_USERS) {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ ...data, password: hash }, { transaction });
    usersByName.set(user.username, user);
  }
  return usersByName;
}

async function createCars(usersByName: Map<string, User>, transaction: Transaction) {
  const carsByPlate = new Map<string, Car>();
  for (const { owner, ...data } of SEED_CARS) {
    const car = await Car.create(
      { ...data, user_id: usersByName.get(owner)!.id },
      { transaction },
    );
    carsByPlate.set(car.plate, car);
  }
  return carsByPlate;
}

async function createBookings(
  usersByName: Map<string, User>,
  carsByPlate: Map<string, Car>,
  transaction: Transaction,
) {
  await Booking.create(
    {
      user_id: usersByName.get('client2')!.id,
      car_id: carsByPlate.get('К012МН38')!.id,
      desired_at: daysFromNow(30),
      comment: 'Хочу заменить летнюю резину на зимнюю',
      status: BookingStatus.PENDING,
      created_at: daysFromNow(0),
    },
    { transaction },
  );
  await Booking.create(
    {
      user_id: usersByName.get('client3')!.id,
      car_id: carsByPlate.get('М345НО38')!.id,
      desired_at: daysFromNow(-4),
      comment: 'Нужно посмотреть кондиционер',
      status: BookingStatus.REJECTED,
      reject_reason: 'Услуга временно не оказывается',
      created_at: daysFromNow(-6),
    },
    { transaction },
  );
  return Booking.create(
    {
      user_id: usersByName.get('client1')!.id,
      car_id: carsByPlate.get('А123ВС38')!.id,
      desired_at: daysFromNow(-1),
      comment: 'Шумит двигатель после запуска',
      status: BookingStatus.CONFIRMED,
      created_at: daysFromNow(-2),
    },
    { transaction },
  );
}

async function createOrder(
  seed: SeedOrder,
  refs: {
    usersByName: Map<string, User>;
    carsByPlate: Map<string, Car>;
    servicesByName: Map<string, ServiceItem>;
    partsByArticle: Map<string, Part>;
    confirmedBooking: Booking;
  },
  transaction: Transaction,
) {
  const { usersByName, carsByPlate, servicesByName, partsByArticle } = refs;
  const createdAt = daysFromNow(-seed.daysAgo);
  const authorId = usersByName.get(seed.author)!.id;

  const order = await WorkOrder.create(
    {
      booking_id: seed.linkConfirmedBooking ? refs.confirmedBooking.id : null,
      car_id: carsByPlate.get(seed.plate)!.id,
      master_id: usersByName.get(seed.master)!.id,
      created_by: authorId,
      complaint: seed.complaint,
      mileage: seed.mileage,
      diagnosis: seed.diagnosis ?? null,
      cancel_reason: seed.cancelReason ?? null,
      status: seed.status,
      created_at: createdAt,
    },
    { transaction },
  );

  const serviceItems: PricedItem[] = [];
  const partItems: PricedItem[] = [];

  for (const item of seed.services) {
    const service = servicesByName.get(item.key)!;
    const price = item.price ?? service.price;
    await OrderServiceItem.create(
      { order_id: order.id, service_id: service.id, quantity: item.quantity, price },
      { transaction },
    );
    serviceItems.push({ price, quantity: item.quantity });
  }

  for (const item of seed.parts) {
    const part = partsByArticle.get(item.key)!;
    const price = item.price ?? part.price;
    await OrderPart.create(
      { order_id: order.id, part_id: part.id, quantity: item.quantity, price },
      { transaction },
    );
    partItems.push({ price, quantity: item.quantity });
    if (seed.status !== OrderStatus.CANCELLED) {
      await part.decrement('count', { by: item.quantity, transaction });
    }
  }

  let changedAt = createdAt;
  await OrderStatusHistory.create(
    {
      order_id: order.id,
      status: OrderStatus.ACCEPTED,
      changed_by: authorId,
      changed_at: changedAt,
    },
    { transaction },
  );
  for (const step of seed.history) {
    changedAt = new Date(changedAt.getTime() + 3 * HOUR_MS);
    await OrderStatusHistory.create(
      {
        order_id: order.id,
        status: step.status,
        changed_by: usersByName.get(step.by)!.id,
        changed_at: changedAt,
      },
      { transaction },
    );
  }

  for (const file of seed.photos) {
    await copyFile(join(SEED_IMAGES_DIR, 'orders', file), join(UPLOADS_DIR, 'orders', `seed-${file}`));
    await OrderPhoto.create(
      {
        order_id: order.id,
        url: `/uploads/orders/seed-${file}`,
        uploaded_by: usersByName.get(seed.master)!.id,
        uploaded_at: new Date(createdAt.getTime() + 3 * HOUR_MS),
      },
      { transaction },
    );
  }

  await order.update(
    {
      total: calcTotal(serviceItems, partItems),
      closed_at: seed.status === OrderStatus.ISSUED ? changedAt : null,
    },
    { transaction },
  );
}

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Сид нельзя запускать при NODE_ENV=production');
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const sequelize = app.get(Sequelize);

  try {
    await sequelize.sync({ force: true });
    await mkdir(join(UPLOADS_DIR, 'orders'), { recursive: true });
    await sequelize.transaction(async (transaction) => {

      const usersByName = await createUsers(transaction);
      const carsByPlate = await createCars(usersByName, transaction);

      const services = await ServiceItem.bulkCreate(SEED_SERVICES, { transaction });
      const servicesByName = new Map(services.map((item) => [item.name, item]));

      const parts = await Part.bulkCreate(SEED_PARTS, { transaction });
      await attachPartImages(parts, transaction);
      const partsByArticle = new Map(parts.map((item) => [item.article, item]));

      const confirmedBooking = await createBookings(usersByName, carsByPlate, transaction);

      for (const order of SEED_ORDERS) {
        await createOrder(
          order,
          { usersByName, carsByPlate, servicesByName, partsByArticle, confirmedBooking },
          transaction,
        );
      }
    });

    console.log('Тестовые данные загружены');
  } finally {
    await app.close();
  }
}

seed().catch((error: unknown) => {
  console.error('Ошибка сида:', error);
  process.exitCode = 1;
});
