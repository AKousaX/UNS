import type {Mode} from './game.ts';
export type Invitation={roomId:string;sender:string;mode:Mode;status:'pending'|'accepted'|'declined'|'cancelled';created:number};
export const INVITE_MS=300000;
export function invitationAction(i:Invitation,uid:string,now:number){if(i.status!=='pending'||now-i.created>=INVITE_MS)return 'none';return i.sender===uid?'cancel':'respond';}
