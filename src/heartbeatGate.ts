// A foreground session sends at most one outstanding heartbeat.
// A failed write can be retried on the next eligible event.
export function createHeartbeatGate(minIntervalMs = 60_000) {
 let pending = false;
 let lastSuccess: number | null = null;
 return async (eligible: boolean, write: () => Promise<unknown>, now: () => number = Date.now): Promise<boolean> => {
  if (!eligible || pending || (lastSuccess !== null && now() - lastSuccess < minIntervalMs)) return false;
  pending = true;
  try { await write(); lastSuccess = now(); return true; }
  catch { return false; }
  finally { pending = false; }
 };
}
