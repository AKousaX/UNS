import {emptyGear,type EscapeState} from './escape.ts';
export function cooperationProgress(state:EscapeState,role:number){
 const gear=state.gear??emptyGear();
 return {found:gear.found[role],sent:gear.sent[role],received:gear.sent[1-role],opened:gear.opened[role]};
}
export function cooperationStep(state:EscapeState,role:number){
 const p=cooperationProgress(state,role);
 return !p.found?'find':!p.sent?'send':!p.received?'wait':!p.opened?'open':!cooperationProgress(state,1-role).opened?'partner':'solve';
}
