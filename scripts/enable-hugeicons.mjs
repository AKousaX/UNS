import {writeFileSync} from 'node:fs';
import * as icons from '@hugeicons/core-free-icons';
const names={home:'Home01Icon',settings:'Settings01Icon',games:'GameController01Icon',heart:'FavouriteIcon',more:'MoreHorizontalIcon',bag:'Backpack01Icon',clue:'Note01Icon',hint:'Idea01Icon',lock:'LockKeyIcon'};
for(const name of Object.values(names))if(!icons[name])throw new Error(`Missing Hugeicons export: ${name}; fallback unchanged`);
writeFileSync(new URL('../src/AppIcon.tsx',import.meta.url),`import {HugeiconsIcon} from '@hugeicons/react';\nimport {${Object.values(names).join(',')}} from '@hugeicons/core-free-icons';\nconst icons={${Object.entries(names).map(([k,v])=>`${k}:${v}`).join(',')}};\nexport type IconName=keyof typeof icons;\nexport function AppIcon({name}:{name:IconName}){return <HugeiconsIcon icon={icons[name]} size={24} strokeWidth={1.7} aria-hidden="true"/>;}\n`);
