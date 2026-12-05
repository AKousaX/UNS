import {INVITE_MS,type Invitation} from './invitations.ts';
/** Only pending and accepted invitations have time-dependent UI. */
export function invitationDelay(invite:Invitation|null,now:number):number|null {
 if(!invite || (invite.status!=='pending' && invite.status!=='accepted'))return null;
 const remaining=invite.created+INVITE_MS-now;
 return Number.isFinite(remaining)&&remaining>0?Math.min(remaining,INVITE_MS):null;
}
