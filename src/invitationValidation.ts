import type {Invitation} from './invitations.ts';
import {validRoomId} from './roomSession.ts';
export function decodeInvitation(value: unknown): Invitation {
  if (!value || typeof value !== 'object') throw new Error('بيانات الدعوة غير صالحة');
  const d = value as Record<string, unknown>;
  const created = d.created as {toMillis?: () => unknown} | undefined;
  const time = typeof created?.toMillis === 'function' ? created.toMillis() : NaN;
  if (typeof d.roomId !== 'string' || !validRoomId(d.roomId) || typeof d.sender !== 'string' || !d.sender.trim() ||
      !['classic','infinite','gobblet','connect4','words','escape'].includes(d.mode as string) ||
      !['pending','accepted','declined','cancelled'].includes(d.status as string) ||
      typeof time !== 'number' || !Number.isFinite(time) || time <= 0) throw new Error('بيانات الدعوة غير صالحة');
  return {roomId:d.roomId,sender:d.sender,mode:d.mode as Invitation['mode'],status:d.status as Invitation['status'],created:time};
}
