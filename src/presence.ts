export const HEARTBEAT_MS=60_000;
export const EXPIRY_MS=150_000;
export type PresenceStatus='unknown'|'active'|'inactive';
export function presenceStatus(lastSeen:number|null,now:number,confirmed:boolean):PresenceStatus{
 if(!confirmed)return 'unknown';
 return lastSeen!==null&&Number.isFinite(lastSeen)&&lastSeen<=now+30_000&&now-lastSeen<=EXPIRY_MS?'active':'inactive';
}
