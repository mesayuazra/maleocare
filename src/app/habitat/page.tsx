import Link from 'next/link';
import { MarkerArt } from '@/components/habitat/MarkerArt';
import { networkKpis } from '@/data/network';
import { HabitatMap, Splash } from './HabitatMap';

function Header() {
  return <header className="topbar"><Link className="brand" href="/habitat" aria-label="MaleoCare habitat map">
    <strong>MaleoCare</strong><i/><span>Habitat Monitoring &amp; Conservation Network</span>
  </Link><div className="header-right"><span>by <b>Absolute Cinema</b></span></div></header>;
}

// Render the static dashboard symbols once, outside the interactive map boundary.
export default function HabitatPage() {
  return <main className="page"><Header/><section className="intro"><div className="intro-copy"><div className="eyebrow">HABITAT NETWORK</div><h1>Sulawesi Maleo Habitat</h1><p>Monitoring sample of nesting areas, wildlife, and field activity.</p></div>
    <div className="stats">
      <article className="stat stat-egg"><MarkerArt kind="hatched"/><div><label>Eggs Hatched</label><strong>{networkKpis.hatched}</strong></div><small>↑ 12%</small></article>
      <article className="stat stat-alert"><MarkerArt kind="review"/><div><label>Needs Confirmation</label><strong>{networkKpis.review}</strong></div></article>
      <article className="stat stat-cam"><MarkerArt kind="camera"/><div><label>Active Cameras</label><strong>{networkKpis.cameras}</strong></div></article>
      <article className="stat stat-protected"><MarkerArt kind="protected"/><div><label>Protected Sites</label><strong>{networkKpis.protected}</strong></div></article>
    </div>
  </section>
  <HabitatMap/>
  <div className="legend"><b>Legend</b>
    <span><MarkerArt kind="adult"/> Maleo · tracking</span>
    <span className="red"><MarkerArt kind="warning"/> Monitor lizard</span>
    <span><MarkerArt kind="nest"/> Nest Zone</span>
    <span><MarkerArt kind="camera"/> Camera</span>
    <span className="orange"><MarkerArt kind="hatchery"/> Hatchery</span>
    <span><MarkerArt kind="forest"/> Jungle Area</span>
  </div>
  <Splash/></main>;
}
