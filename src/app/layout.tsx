import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title:'MaleoCare | Habitat Atlas', description:'Maleo habitat monitoring and conservation network' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
