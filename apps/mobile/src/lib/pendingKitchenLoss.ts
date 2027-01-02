import type { KitchenLossMutation } from '../api/liveModules';
import { safeRouteId } from '../api/routeId';
import { receiptUuid } from '../api/stockReceipt';
import { getDurableItem, removeDurableItem, setDurableItem } from './storage';

const active = new Set<string>();

function lossKey(hotelId: string, userId: string) {
  if (!/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(hotelId) || hotelId.length > 263 ||
      !/^[A-Za-z0-9_-]{1,100}$/.test(userId)) throw new Error('Invalid kitchen loss identity');
  return 'marina.stock.loss.v1.' + hotelId + '.' + userId;
}

function checkedLoss(value: unknown): KitchenLossMutation {
  if (!value || typeof value !== 'object') throw new Error('Invalid kitchen loss journal');
  const { movement_id, stock_item_id, kind, quantity, reason } = value as KitchenLossMutation;
  if (!receiptUuid(movement_id) || !['WASTE', 'SPOILAGE'].includes(kind) ||
      typeof quantity !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/.test(quantity) || Number(quantity) <= 0 ||
      typeof reason !== 'string' || reason.trim().length < 3 || reason.length > 500) {
    throw new Error('Invalid kitchen loss journal');
  }
  return { movement_id, stock_item_id: safeRouteId(stock_item_id), kind, quantity, reason };
}

export async function readPendingKitchenLoss(hotelId: string, userId: string) {
  const raw = await getDurableItem(lossKey(hotelId, userId));
  return raw === null ? null : checkedLoss(JSON.parse(raw));
}

export async function executePendingKitchenLoss(
  hotelId: string,
  userId: string,
  operation: KitchenLossMutation,
  replay: boolean,
  send: (payload: KitchenLossMutation) => Promise<unknown>,
) {
  const key = lossKey(hotelId, userId);
  if (active.has(key)) throw new Error('Kitchen loss is busy');
  active.add(key);
  try {
    const payload = checkedLoss(operation);
    const serialized = JSON.stringify(payload);
    const pending = await readPendingKitchenLoss(hotelId, userId);
    if (replay) {
      if (!pending || JSON.stringify(pending) !== serialized) throw new Error('Pending kitchen loss changed');
    } else {
      if (pending) throw new Error('Review the pending kitchen loss first');
      await setDurableItem(key, serialized);
    }
    await send(payload);
    if (await getDurableItem(key) !== serialized) throw new Error('Pending kitchen loss changed');
    await removeDurableItem(key);
  } finally {
    active.delete(key);
  }
}
