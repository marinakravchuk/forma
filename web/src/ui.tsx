import { useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { assets } from './assets';
import { store } from './store';
import type { OrderStatus, Order } from './types';

const glyphs: Record<string, ReactNode> = {
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
  heart: <path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></>,
  bag: <><path d="M4.5 7.5h15L21 21H3L4.5 7.5Z"/><path d="M8 8V6a4 4 0 0 1 8 0v3"/></>,
  store: <><path d="M4 10v11h16V10M2 10l2-7h16l2 7M8 21v-7h8v7"/><path d="M2 10c0 3 5 3 5 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 5 3 5 0"/></>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  spark: <path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/>,
  package: <path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10M8 4l9 5"/>,
  pin: <><path d="M19 10c0 6-7 12-7 12S5 16 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></>,
  truck: <><path d="M1 4h13v13H1V4Zm13 5h4l4 4v4h-8"/><circle cx="5" cy="18" r="3"/><circle cx="18" cy="18" r="3"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  chart: <path d="M4 4v16h17M9 15v-4m5 4V7m5 8v-5"/>,
  edit: <path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-3 3 5 5"/>,
  trash: <path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  home: <path d="m3 10 9-8 9 8v12h-7v-8h-4v8H3V10Z"/>,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6"/>,
  'chevron-right': <path d="m9 6 6 6-6 6"/>,
  'chevron-down': <path d="m6 9 6 6 6-6"/>,
  'arrow-up': <path d="m6 14 6-6 6 6M12 8v12"/>,
  menu: <path d="M3 5h18M3 12h18M3 19h18"/>,
  filter: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="white"/><circle cx="15" cy="17" r="3" fill="white"/></>,
  logout: <><path d="M10 4H4v16h6M10 12h11m-4-4 4 4-4 4"/></>,
};

export function Icon({name,size=20,className=''}:{name:string;size?:number;className?:string}) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name] || glyphs.spark}</svg>;
}
export function ProductImage({imageKey,className='',alt=''}:{imageKey:string;className?:string;alt?:string}) {
  return <img className={'product-image ' + className} src={assets[imageKey] || assets['basic-tee']} alt={alt} loading="lazy" decoding="async" />;
}
export function useMarket() {
  return useSyncExternalStore(store.subscribe, store.getRevision, store.getRevision);
}
export function money(cents:number) {
  return (cents/100).toLocaleString('en-GB',{style:'currency',currency:'EUR',minimumFractionDigits:cents % 100 ? 2 : 0,maximumFractionDigits:2});
}
export function formatDate(value:string) {
  return new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
}
export const statusLabels: Record<OrderStatus,string> = {new:'New',processing:'Processing',shipped:'Shipped',delivered:'Delivered',cancelled:'Cancelled'};
export function OrderBadge({order}:{order:Order}) {
  const values=Object.values(order.sellerStatuses);
  const active=values.filter(status=>status!=='cancelled');
  let label=statusLabels[order.status];
  if(active.some(s=>s==='shipped'||s==='delivered') && active.some(s=>s==='new'||s==='processing')) label='Partially shipped';
  else if(values.some(s=>s==='cancelled') && active.length) label=active.every(s=>s==='delivered')?'Partially fulfilled':'Partially cancelled';
  return <span data-testid="order-status" className={'badge status-' + order.status}>{label}</span>;
}
export function EmptyState({icon='bag',title,description,children}:{icon?:string;title:string;description:string;children?:ReactNode}) {
  return <div className="empty-state"><div className="empty-symbol"><Icon name={icon} size={30}/></div><h2 data-testid="empty-state-title">{title}</h2><p>{description}</p>{children || <a href="#/catalog" className="button primary">Shop the collection</a>}</div>;
}
