import {HugeiconsIcon} from '@hugeicons/react';
import {Home01Icon,Settings01Icon,GameController01Icon,FavouriteIcon,MoreHorizontalIcon,Backpack01Icon,Note01Icon,Idea01Icon,LockKeyIcon} from '@hugeicons/core-free-icons';
const icons={home:Home01Icon,settings:Settings01Icon,games:GameController01Icon,heart:FavouriteIcon,more:MoreHorizontalIcon,bag:Backpack01Icon,clue:Note01Icon,hint:Idea01Icon,lock:LockKeyIcon};
export type IconName=keyof typeof icons;
export function AppIcon({name}:{name:IconName}){return <HugeiconsIcon icon={icons[name]} size={24} strokeWidth={1.7} aria-hidden="true"/>;}
