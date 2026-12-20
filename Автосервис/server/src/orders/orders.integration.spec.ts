import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { readFileSync } from 'fs';
import { parseEnv } from 'util';
import { Sequelize } from 'sequelize-typescript';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/types/auth-user';
import {
  Booking,
  Car,
  models,
  OrderPart,
  OrderPhoto,
  OrderServiceItem,
  OrderStatusHistory,
  Part,
  ServiceItem,
  User,
  WorkOrder,
} from '../models';
import { OrderItemsService } from './order-items.service';
import { OrdersService } from './orders.service';

const env = parseEnv(readFileSync('../.env', 'utf8'));

const TEST_DB = 'autoservice_test';
const connection = {
  dialect: 'postgres' as const,
  host: env.DB_HOST,
  port: Number(env.DB_PORT),
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  logging: false,
};

describe('Заказы и склад (тестовая база)', () => {
  let sequelize: Sequelize;
  let orders: OrdersService;
  let items: OrderItemsService;
  let receptionist: AuthUser;
  let master: AuthUser;
  let otherMaster: AuthUser;
  let client: AuthUser;
  let carId: number;
  let service: ServiceItem;
  let part: Part;
  let orderId: number;

  async function createUser(username: string, role: Role): Promise<AuthUser> {
    const user = await User.create({
      username,
      role,
      password: 'hash',
      firstname: 'Имя',
      lastname: 'Фамилия',
      phone: '+79000000000',
    });
    return { id: user.id, role };
  }

  async function stock() {
    return (await Part.findByPk(part.id))!.count;
  }

  beforeAll(async () => {
    const main = new Sequelize({ ...connection, database: env.DB_NAME });
    const [found] = await main.query(`SELECT 1 FROM pg_database WHERE datname = '${TEST_DB}'`);
    if (found.length === 0) {
      await main.query(`CREATE DATABASE ${TEST_DB}`);
    }
    await main.close();

    sequelize = new Sequelize({ ...connection, database: TEST_DB, models });
    await sequelize.sync({ force: true });
    orders = new OrdersService(
      sequelize,
      WorkOrder,
      Booking,
      Car,
      User,
      OrderPart,
      OrderServiceItem,
      OrderStatusHistory,
      Part,
    );
    items = new OrderItemsService(
      sequelize,
      orders,
      WorkOrder,
      ServiceItem,
      Part,
      OrderServiceItem,
      OrderPart,
      OrderPhoto,
    );

    receptionist = await createUser('receptionist', Role.RECEPTIONIST);
    master = await createUser('master', Role.MASTER);
    otherMaster = await createUser('other_master', Role.MASTER);
    client = await createUser('client', Role.CLIENT);
    const car = await Car.create({
      user_id: client.id,
      brand: 'Lada',
      model: 'Vesta',
      year: 2021,
      plate: 'T001TT38',
    });
    carId = car.id;
    service = await ServiceItem.create({ name: 'Диагностика', price: '1500.00' });
  });

  beforeEach(async () => {
    part = await Part.create({
      name: 'Свеча',
      article: `SPK-${Date.now()}-${Math.random()}`.slice(0, 30),
      price: '480.25',
      count: 5,
    });
    const order = await orders.create({ carId, masterId: master.id, complaint: 'Тест' }, receptionist);
    orderId = order.id;
    await orders.changeStatus(orderId, { status: OrderStatus.DIAGNOSTICS }, master);
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('добавление запчасти списывает остаток и пересчитывает total', async () => {
    const order = await items.addPart(orderId, { partId: part.id, quantity: 2 }, master);
    expect(await stock()).toBe(3);
    expect(order.total).toBe('960.50');
  });

  it('нехватка на складе даёт 409 и ничего не меняет', async () => {
    await expect(items.addPart(orderId, { partId: part.id, quantity: 6 }, master)).rejects.toThrow(
      ConflictException,
    );
    expect(await stock()).toBe(5);
    expect((await orders.findOne(orderId, master)).total).toBe('0.00');
  });

  it('удаление позиции возвращает запчасти на склад', async () => {
    const withPart = await items.addPart(orderId, { partId: part.id, quantity: 4 }, master);
    const order = await items.removePart(orderId, withPart.parts[0].id, master);
    expect(await stock()).toBe(5);
    expect(order.total).toBe('0.00');
  });

  it('отмена требует причину и возвращает остатки', async () => {
    await items.addPart(orderId, { partId: part.id, quantity: 2 }, master);
    await expect(
      orders.changeStatus(orderId, { status: OrderStatus.CANCELLED }, receptionist),
    ).rejects.toThrow(BadRequestException);
    expect(await stock()).toBe(3);

    const order = await orders.changeStatus(
      orderId,
      { status: OrderStatus.CANCELLED, reason: 'Клиент передумал' },
      receptionist,
    );
    expect(order.status).toBe(OrderStatus.CANCELLED);
    expect(order.cancel_reason).toBe('Клиент передумал');
    expect(await stock()).toBe(5);
  });

  it('цена позиции не меняется после изменения прайса', async () => {
    await items.addService(orderId, { serviceId: service.id, quantity: 1 }, master);
    await service.update({ price: '9999.00' });
    const order = await items.addService(orderId, { serviceId: service.id, quantity: 1 }, master);
    await service.update({ price: '1500.00' });

    expect(order.services).toHaveLength(1);
    expect(order.services[0].quantity).toBe(2);
    expect(order.services[0].price).toBe('1500.00');
    expect(order.total).toBe('3000.00');
  });

  it('на согласование нельзя отправить без позиций, чужой мастер не имеет доступа', async () => {
    await expect(
      orders.changeStatus(orderId, { status: OrderStatus.APPROVAL }, master),
    ).rejects.toThrow(ConflictException);
    await expect(
      items.addPart(orderId, { partId: part.id, quantity: 1 }, otherMaster),
    ).rejects.toThrow(ForbiddenException);
    expect(await stock()).toBe(5);
  });

  it('каждая смена статуса попадает в историю', async () => {
    const order = await orders.findOne(orderId, master);
    expect(order.history.map((item: OrderStatusHistory) => item.status)).toEqual([
      OrderStatus.ACCEPTED,
      OrderStatus.DIAGNOSTICS,
    ]);
  });

  it('фильтр автомобиля ограничивает историю выбранной машиной и сохраняет проверку владельца', async () => {
    const otherOwner = await createUser('other_client', Role.CLIENT);
    const otherCar = await Car.create({
      user_id: otherOwner.id,
      brand: 'Kia',
      model: 'Rio',
      year: 2020,
      plate: 'К002ММ38',
    });
    const otherOrder = await orders.create({ carId: otherCar.id, masterId: master.id, complaint: 'Тест' }, receptionist);
    const staffResult = await orders.findAll({ carId: otherCar.id, page: 1, limit: 10 }, receptionist);
    expect(staffResult.items.map((order) => order.id)).toEqual([otherOrder.id]);

    const clientResult = await orders.findAll({ carId, page: 1, limit: 10 }, client);
    expect(clientResult.items.map((order) => order.id)).toContain(orderId);
    const foreignResult = await orders.findAll({ carId: otherCar.id, page: 1, limit: 10 }, client);
    expect(foreignResult.items).toEqual([]);
  });
});
