import {toolLocation} from './inventory.ts';
export type InspectionStatus='empty'|'gift'|'sent'|'locked'|'ready'|'opened';
export function inspectionStatus(index:number,location:number,found:boolean,sent:boolean,received:boolean,opened:boolean):InspectionStatus {
 if(index===location)return opened?'opened':received?'ready':'locked';
 if(index===toolLocation(location))return sent?'sent':found?'gift':'empty';
 return 'empty';
}
