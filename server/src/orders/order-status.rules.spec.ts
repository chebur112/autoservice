import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';
import { allowedActions, canEditItems, canTransition, OrderAccess } from './order-status.rules';

const stranger: OrderAccess = { isOwner: false, isAssignedMaster: false, itemsCount: 1 };
const owner: OrderAccess = { ...stranger, isOwner: true };
const assigned: OrderAccess = { ...stranger, isAssignedMaster: true };

describe('canTransition: разрешённые переходы', () => {
  it.each([
    [Role.MASTER, OrderStatus.ACCEPTED, OrderStatus.DIAGNOSTICS, assigned],
    [Role.MASTER, OrderStatus.DIAGNOSTICS, OrderStatus.APPROVAL, assigned],
    [Role.CLIENT, OrderStatus.APPROVAL, OrderStatus.IN_WORK, owner],
    [Role.CLIENT, OrderStatus.APPROVAL, OrderStatus.CANCELLED, owner],
    [Role.RECEPTIONIST, OrderStatus.APPROVAL, OrderStatus.CANCELLED, stranger],
    [Role.ADMIN, OrderStatus.APPROVAL, OrderStatus.CANCELLED, stranger],
    [Role.RECEPTIONIST, OrderStatus.ACCEPTED, OrderStatus.CANCELLED, stranger],
    [Role.ADMIN, OrderStatus.DIAGNOSTICS, OrderStatus.CANCELLED, stranger],
    [Role.MASTER, OrderStatus.IN_WORK, OrderStatus.READY, assigned],
    [Role.RECEPTIONIST, OrderStatus.READY, OrderStatus.ISSUED, stranger],
    [Role.ADMIN, OrderStatus.READY, OrderStatus.ISSUED, stranger],
  ])('%s: %s → %s', (role, from, to, access) => {
    expect(canTransition(role, from, to, access)).toBe('allowed');
  });
});

describe('canTransition: не та роль или чужой заказ (403)', () => {
  it.each([
    ['чужой клиент подтверждает стоимость', Role.CLIENT, OrderStatus.APPROVAL, OrderStatus.IN_WORK, stranger],
    ['чужой клиент отказывается', Role.CLIENT, OrderStatus.APPROVAL, OrderStatus.CANCELLED, stranger],
    ['не назначенный мастер начинает диагностику', Role.MASTER, OrderStatus.ACCEPTED, OrderStatus.DIAGNOSTICS, stranger],
    ['не назначенный мастер завершает работы', Role.MASTER, OrderStatus.IN_WORK, OrderStatus.READY, stranger],
    ['приёмщик подтверждает стоимость', Role.RECEPTIONIST, OrderStatus.APPROVAL, OrderStatus.IN_WORK, owner],
    ['приёмщик начинает диагностику', Role.RECEPTIONIST, OrderStatus.ACCEPTED, OrderStatus.DIAGNOSTICS, stranger],
    ['мастер выдаёт автомобиль', Role.MASTER, OrderStatus.READY, OrderStatus.ISSUED, assigned],
    ['клиент отменяет заказ на диагностике', Role.CLIENT, OrderStatus.DIAGNOSTICS, OrderStatus.CANCELLED, owner],
    ['мастер отменяет заказ', Role.MASTER, OrderStatus.ACCEPTED, OrderStatus.CANCELLED, assigned],
  ])('%s', (_name, role, from, to, access) => {
    expect(canTransition(role, from, to, access)).toBe('forbidden');
  });
});

describe('canTransition: недопустимый переход (409)', () => {
  it('diagnostics → approval без позиций', () => {
    expect(
      canTransition(Role.MASTER, OrderStatus.DIAGNOSTICS, OrderStatus.APPROVAL, {
        ...assigned,
        itemsCount: 0,
      }),
    ).toBe('invalid');
  });

  it.each([
    [OrderStatus.ACCEPTED, OrderStatus.APPROVAL],
    [OrderStatus.ACCEPTED, OrderStatus.ISSUED],
    [OrderStatus.DIAGNOSTICS, OrderStatus.IN_WORK],
    [OrderStatus.APPROVAL, OrderStatus.DIAGNOSTICS],
    [OrderStatus.IN_WORK, OrderStatus.ISSUED],
    [OrderStatus.IN_WORK, OrderStatus.CANCELLED],
    [OrderStatus.READY, OrderStatus.CANCELLED],
  ])('переход через статус или назад: %s → %s', (from, to) => {
    for (const role of Object.values(Role)) {
      expect(canTransition(role, from, to, { ...owner, isAssignedMaster: true })).toBe('invalid');
    }
  });

  it.each([OrderStatus.ISSUED, OrderStatus.CANCELLED])('из %s никуда нельзя', (from) => {
    for (const role of Object.values(Role)) {
      for (const to of Object.values(OrderStatus)) {
        expect(canTransition(role, from, to, { ...owner, isAssignedMaster: true })).toBe('invalid');
      }
    }
  });
});

describe('canEditItems', () => {
  it('назначенный мастер, приёмщик и администратор правят позиции на диагностике', () => {
    expect(canEditItems(Role.MASTER, OrderStatus.DIAGNOSTICS, assigned)).toBe('allowed');
    expect(canEditItems(Role.RECEPTIONIST, OrderStatus.DIAGNOSTICS, stranger)).toBe('allowed');
    expect(canEditItems(Role.ADMIN, OrderStatus.DIAGNOSTICS, stranger)).toBe('allowed');
  });

  it('клиент и не назначенный мастер не правят позиции', () => {
    expect(canEditItems(Role.CLIENT, OrderStatus.DIAGNOSTICS, owner)).toBe('forbidden');
    expect(canEditItems(Role.MASTER, OrderStatus.DIAGNOSTICS, stranger)).toBe('forbidden');
  });

  it.each([OrderStatus.ACCEPTED, OrderStatus.APPROVAL, OrderStatus.IN_WORK, OrderStatus.ISSUED])(
    'вне diagnostics позиции заморожены: %s',
    (status) => {
      expect(canEditItems(Role.RECEPTIONIST, status, stranger)).toBe('invalid');
    },
  );
});

describe('allowedActions', () => {
  it('клиент-владелец на согласовании может подтвердить стоимость или отказаться', () => {
    expect(allowedActions(Role.CLIENT, OrderStatus.APPROVAL, owner)).toEqual({
      transitions: [OrderStatus.IN_WORK, OrderStatus.CANCELLED],
      canEditItems: false,
      canUploadPhoto: false,
      canDeletePhoto: false,
    });
  });

  it('назначенный мастер на диагностике правит позиции, грузит фото и отправляет на согласование', () => {
    expect(allowedActions(Role.MASTER, OrderStatus.DIAGNOSTICS, assigned)).toEqual({
      transitions: [OrderStatus.APPROVAL],
      canEditItems: true,
      canUploadPhoto: true,
      canDeletePhoto: true,
    });
  });

  it('без позиций согласование недоступно', () => {
    expect(
      allowedActions(Role.MASTER, OrderStatus.DIAGNOSTICS, { ...assigned, itemsCount: 0 }).transitions,
    ).toEqual([]);
  });

  it('приёмщик на диагностике может только отменить, фото не загружает', () => {
    const actions = allowedActions(Role.RECEPTIONIST, OrderStatus.DIAGNOSTICS, stranger);
    expect(actions.transitions).toEqual([OrderStatus.CANCELLED]);
    expect(actions.canUploadPhoto).toBe(false);
    expect(actions.canDeletePhoto).toBe(true);
  });

  it('по выданному заказу действий нет', () => {
    expect(allowedActions(Role.ADMIN, OrderStatus.ISSUED, stranger).transitions).toEqual([]);
  });
});
