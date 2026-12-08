'use client';
import { create } from 'zustand';
import type { SiteId } from '@/data/cases';
import { seedEvents, predatorSightings, type FieldEvent } from '@/data/field-records';
type CameraView = { night:boolean; pan:number };
type RestoreView = { selectedSite:SiteId|null; zoom:number; pan:{x:number;y:number}; cameraViews:Partial<Record<SiteId,CameraView>> };
type AtlasState = RestoreView & {
  selectedTrackerId:string|null; focusedTrackerId:string|null; selectedSightingId:string|null; focusedSiteId:SiteId|null;
  alertSentSightingIds:string[]; alertEvents:FieldEvent[]; toastMessage:string|null;
  setCameraView:(id:SiteId,view:Partial<CameraView>)=>void; open:(id:SiteId)=>void; close:()=>void;
  openTracker:(id:string)=>void; openSighting:(id:string)=>void; focusSite:(id:SiteId)=>void; clearFocus:()=>void;
  sendRangerAlert:(id:string)=>boolean; clearToast:()=>void;
  changeZoom:(by:number)=>void; move:(x:number,y:number)=>void; restore:(view:RestoreView)=>void; reset:()=>void;
};
const initialSelections={selectedSite:null,selectedTrackerId:null,focusedTrackerId:null,selectedSightingId:null,focusedSiteId:null} as const;
export const useAtlasStore = create<AtlasState>((set) => ({
  ...initialSelections, zoom:1, pan:{x:0,y:0}, cameraViews:{}, alertSentSightingIds:[], alertEvents:[], toastMessage:null,
  setCameraView:(id,view)=>set(s=>({cameraViews:{...s.cameraViews,[id]:{night:s.cameraViews[id]?.night??false,pan:s.cameraViews[id]?.pan??0,...view}}})),
  open:(id)=>set({...initialSelections,selectedSite:id}),
  close:()=>set({selectedSite:null,selectedTrackerId:null,selectedSightingId:null,focusedSiteId:null}),
  openTracker:(id)=>set({selectedSite:null,selectedSightingId:null,focusedSiteId:null,selectedTrackerId:id,focusedTrackerId:id}),
  openSighting:(id)=>set({selectedSite:null,selectedTrackerId:null,focusedSiteId:null,selectedSightingId:id}),
  focusSite:(id)=>set({selectedSite:null,selectedTrackerId:null,selectedSightingId:null,focusedSiteId:id}),
  clearFocus:()=>set({selectedTrackerId:null,focusedTrackerId:null,selectedSightingId:null,focusedSiteId:null}),
  sendRangerAlert:(id)=>{
    let created=false;
    set((state)=>{
      if(state.alertSentSightingIds.includes(id))return state;
      const sighting=predatorSightings.find((item)=>item.sightingId===id);
      if(!sighting)return state;
      created=true;
      const now=new Date();
      const event:FieldEvent={
        eventId:`EV-ALERT-${id}`,category:'predator',title:'Ranger alert recorded',
        description:`A simulated in-app alert was recorded for ${sighting.species}. No external message was sent.`,
        occurredAt:now.toISOString(),timeLabel:now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Makassar'})+' WITA',
        location:sighting.location,wildlifeId:sighting.sightingId,status:'Alert sent · simulated',source:'Local prototype action',
        target:{kind:'predator',sightingId:id},
      };
      return {alertSentSightingIds:[...state.alertSentSightingIds,id],alertEvents:[event,...state.alertEvents],toastMessage:'Simulated alert recorded in this app. No external message was sent.'};
    });
    return created;
  },
  clearToast:()=>set({toastMessage:null}),
  changeZoom:(by)=>set(s=>({zoom:Math.max(1,Math.min(1.7,s.zoom+by))})),
  move:(x,y)=>set(s=>({pan:{x:Math.max(-100,Math.min(100,s.pan.x+x)),y:Math.max(-80,Math.min(80,s.pan.y+y))}})),
  restore:(view)=>set({...view,selectedTrackerId:null,selectedSightingId:null,focusedSiteId:null}),
  reset:()=>set({...initialSelections,zoom:1,pan:{x:0,y:0},cameraViews:{},focusedTrackerId:null}),
}));

export function selectEvents(state:Pick<AtlasState,'alertEvents'>):FieldEvent[]{
  return [...state.alertEvents,...seedEvents].sort((a,b)=>Date.parse(b.occurredAt)-Date.parse(a.occurredAt));
}
