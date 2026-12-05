export type Hotspot={label:string;x:number;y:number;width:number;height:number};
export type RoomDefinition={name:string;image:string;spots:readonly Hotspot[]};
// Percentages refer to the original image, not the viewport.
export const glassGarden:RoomDefinition={name:'الحديقة الزجاجية',image:'escape/rooms/glass-garden.webp',spots:[
 {label:'السبورة',x:71,y:33,width:22,height:43},
 {label:'حوض الماء',x:0,y:86,width:14,height:13},
 {label:'أصيص الشجرة',x:43,y:74,width:9,height:14}
]};
