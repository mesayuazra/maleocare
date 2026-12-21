import { z } from 'zod';
export type SiteId = 'site-01' | 'site-02' | 'site-03' | 'site-04';
export type Site = { id: SiteId; cam: string; name: string; status: string; tone: string; x: number; y: number; scene: string; nightScene: string; ai: string; verification: string };
export const siteSchema = z.object({ id:z.enum(['site-01','site-02','site-03','site-04']), cam:z.string(), name:z.string(), status:z.string(), tone:z.string(), x:z.number().min(0).max(100), y:z.number().min(0).max(100), scene:z.string(), nightScene:z.string(), ai:z.string(), verification:z.string() });
export const sites: Site[] = siteSchema.array().parse([
  { id:'site-01', cam:'CAM 01', name:'Nest Zone A', status:'Monitoring', tone:'green', x:34, y:23, scene:'/images/cameras/cam01-day.webp', nightScene:'/images/cameras/cam01-night.webp', ai:'Maleo digging activity detected', verification:'No egg found · Ranger checked' },
  { id:'site-02', cam:'CAM 02', name:'Hatchery Zone', status:'Protected', tone:'green', x:82, y:22, scene:'/images/cameras/cam02-day.webp', nightScene:'/images/cameras/cam02-night.webp', ai:'Buried nest environment stable', verification:'Buried egg protected · Incubation monitoring' },
  { id:'site-03', cam:'CAM 03', name:'Nest Zone C', status:'Review pending', tone:'amber', x:29, y:72, scene:'/images/cameras/cam03-day.webp', nightScene:'/images/cameras/cam03-night.webp', ai:'Buried egg verified; specialist decision pending', verification:'Egg confirmed by ranger' },
  { id:'site-04', cam:'CAM 04', name:'Post-Hatch Corridor', status:'Post-hatch watch', tone:'blue', x:68, y:67, scene:'/images/cameras/cam04-day.webp', nightScene:'/images/cameras/cam04-night.webp', ai:'Hatched Maleo chick observed; neck tag is conceptual', verification:'Hatch confirmed · Post-hatch follow-up' },
]);
