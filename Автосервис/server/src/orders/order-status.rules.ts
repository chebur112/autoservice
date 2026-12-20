import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';

export interface OrderAccess {
  isOwner: boolean;
  isAssignedMaster: boolean;
  itemsCount: number;
}

export type RuleResult = 'allowed' | 'forbidden' | 'invalid';

interface Transition {
  from: OrderStatus[];
  to: OrderStatus;
  who: (role: Role, access: OrderAccess) => boolean;
  condition?: (access: OrderAccess) => boolean;
}

const isStaffRole = (role: Role) => role === Role.RECEPTIONIST || role === Role.ADMIN;
const isAssignedMaster = (role: Role, access: OrderAccess) =>
  role === Role.MASTER && access.isAssignedMaster;
const isCarOwner = (role: Role, access: OrderAccess) => role === Role.CLIENT && access.isOwner;

const TRANSITIONS: Transition[] = [
  { from: [OrderStatus.ACCEPTED], to: OrderStatus.DIAGNOSTICS, who: isAssignedMaster },
  {
    from: [OrderStatus.DIAGNOSTICS],
    to: OrderStatus.APPROVAL,
    who: isAssignedMaster,
    condition: (access) => access.itemsCount > 0,
  },
  { from: [OrderStatus.APPROVAL], to: OrderStatus.IN_WORK, who: isCarOwner },
  {
    from: [OrderStatus.APPROVAL],
    to: OrderStatus.CANCELLED,
    who: (role, access) => isCarOwner(role, access) || isStaffRole(role),
  },
  {
    from: [OrderStatus.ACCEPTED, OrderStatus.DIAGNOSTICS],
    to: OrderStatus.CANCELLED,
    who: isStaffRole,
  },
  { from: [OrderStatus.IN_WORK], to: OrderStatus.READY, who: isAssignedMaster },
  { from: [OrderStatus.READY], to: OrderStatus.ISSUED, who: isStaffRole },
];

export function canTransition(
  role: Role,
  from: OrderStatus,
  to: OrderStatus,
  access: OrderAccess,
): RuleResult {
  const transition = TRANSITIONS.find((item) => item.from.includes(from) && item.to === to);
  if (!transition) {
    return 'invalid';
  }
  if (!transition.who(role, access)) {
    return 'forbidden';
  }
  if (transition.condition && !transition.condition(access)) {
    return 'invalid';
  }
  return 'allowed';
}

export function canEditItems(role: Role, status: OrderStatus, access: OrderAccess): RuleResult {
  if (!isStaffRole(role) && !isAssignedMaster(role, access)) {
    return 'forbidden';
  }
  return status === OrderStatus.DIAGNOSTICS ? 'allowed' : 'invalid';
}

export function canUploadPhoto(role: Role, status: OrderStatus, access: OrderAccess): RuleResult {
  if (!isAssignedMaster(role, access)) {
    return 'forbidden';
  }
  return status === OrderStatus.DIAGNOSTICS ? 'allowed' : 'invalid';
}

export function canDeletePhoto(role: Role, access: OrderAccess) {
  return isStaffRole(role) || isAssignedMaster(role, access);
}

export interface OrderActions {
  transitions: OrderStatus[];
  canEditItems: boolean;
  canUploadPhoto: boolean;
  canDeletePhoto: boolean;
}

export function allowedActions(role: Role, status: OrderStatus, access: OrderAccess): OrderActions {
  return {
    transitions: Object.values(OrderStatus).filter(
      (to) => canTransition(role, status, to, access) === 'allowed',
    ),
    canEditItems: canEditItems(role, status, access) === 'allowed',
    canUploadPhoto: canUploadPhoto(role, status, access) === 'allowed',
    canDeletePhoto: canDeletePhoto(role, access),
  };
}
