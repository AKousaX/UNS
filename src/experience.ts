export type Preferences = { sound: boolean; motion: boolean };
export const defaults: Preferences = {sound:false,motion:true};
export function parsePreferences(raw: string|null): Preferences {
  try { const p=JSON.parse(raw??'null'); return {sound:p?.sound===true,motion:p?.motion!==false}; } catch { return {...defaults}; }
}
export function feedback(previous:{ply:number;winner:unknown;stage:number}|null,next:{ply:number;winner:unknown;stage:number}): 'win'|'step'|'move'|null {
  if(!previous)return null;
  if(previous.winner===null&&next.winner!==null)return next.winner==='draw'?'move':'win';
  if(next.stage>previous.stage)return 'step';
  return next.ply>previous.ply?'move':null;
}
