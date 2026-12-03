export const validRoomId=(id:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export function readRoom(storage:Pick<Storage,'getItem'>,uid:string):string {try{const id=storage.getItem('schatzi.room.'+uid)||'';return validRoomId(id)?id:'';}catch{return '';}}
export function saveRoom(storage:Pick<Storage,'setItem'|'removeItem'>,uid:string,id:string){try{if(validRoomId(id))storage.setItem('schatzi.room.'+uid,id);else storage.removeItem('schatzi.room.'+uid);}catch{/* storage unavailable */}}
export function canSend(connected:boolean,confirmed:boolean,member:boolean,busy:boolean){return connected&&confirmed&&member&&!busy;}
