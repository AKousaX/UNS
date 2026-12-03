export type Tool='key'|'lens'|'handle';
export const toolNames:Record<Tool,string>={key:'مفتاح',lens:'عدسة مكبرة',handle:'مقبض'};
export function toolFor(stage:number,role:number):Tool{return (['key','lens','handle'] as const)[(stage+role)%3];}
export function toolLocation(clueLocation:number):number{return (clueLocation+1)%3;}
export type Inventory={collected:boolean;unlocked:boolean};
export const emptyInventory:Inventory={collected:false,unlocked:false};
export function inspectItem(inventory:Inventory,index:number,clueLocation:number):Inventory{return index===toolLocation(clueLocation)?{...inventory,collected:true}:inventory;}
export function useTool(inventory:Inventory):Inventory{return inventory.collected?{...inventory,unlocked:true}:inventory;}
