import { inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { listed } from './state';
import { marketPath } from '../../ui/market-route';

export const routes: Routes=[
  {path:'',pathMatch:'full',loadComponent:()=>import('../markets/home').then(m=>m.Home)},
  {path:'rynki',loadComponent:()=>import('../markets/directory').then(m=>m.Directory)},
  {path:'rynki/:symbol',canActivate:[(route,state)=>{
    const router=inject(Router),url=router.parseUrl(state.url);
    const raw=route.paramMap.get('symbol')??'',symbol=raw.toUpperCase();
    const redirect=(path:string)=>{
      const target=router.parseUrl(path);target.queryParams=url.queryParams;target.fragment=url.fragment;return target;
    };
    return !listed.has(symbol)?redirect('/rynki'):symbol!==raw?redirect(marketPath(symbol)):true;
  }],loadComponent:()=>import('../markets/instrument').then(m=>m.Instrument)},
  {path:'analityka',loadComponent:()=>import('../analytics/analytics').then(m=>m.Analytics)},
  {path:'czat',loadComponent:()=>import('../chat/guide-chat').then(m=>m.GuideChat)},
  {path:'zlecenia',loadComponent:()=>import('./orders').then(m=>m.Orders)},
  {path:'**',redirectTo:''}
];
