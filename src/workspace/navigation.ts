import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { isEdgeLayout,layoutForViewport,type LayoutVariant } from '../../ui/layout-variant';
import { Workspace } from './state';
import { NavIcon } from './icons';
import { Lookup } from './search';

@Component({selector:'nav[tlNavigation]',imports:[NavIcon],changeDetection:ChangeDetectionStrategy.OnPush,
  host:{'[class]':'mobile() ? "lab-nav phone-nav" : "lab-nav top-quick-nav"','[attr.aria-label]':'mobile() ? "Nawigacja mobilna" : "Nawigacja"'},template:`
  @for(item of model.destinations;track item.kind){
    <a [href]="model.href(model.paths[item.kind])" [attr.aria-current]="model.isActive(item.kind)?'page':null"
      (click)="model.open($event,model.paths[item.kind])"><tl-icon [name]="item.kind"/>{{item.label}}</a>
  }`})
export class Navigation {readonly mobile=input(false);readonly model=inject(Workspace);}
const variants=[['wczesniejszy','Wcześniejszy'],['obecny','Obecny'],['nastepny','Następny']] as const;

@Component({selector:'tl-header',host:{style:'display:contents'},imports:[NavIcon,Lookup,Navigation],changeDetection:ChangeDetectionStrategy.OnPush,template:`
  <header class="topbar public-demo-top">
    <a class="brand" aria-label="Trading Lab, strona główna" [href]="model.href('/')" (click)="model.open($event,'/')">
      <svg class="lab-mark" width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="32" height="32" rx="10" fill="currentColor"/><path d="M8 21.5 13.5 16l4 4L26 11.5M20.5 11.5H26V17" stroke="white" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"/>
      </svg><span class="lab-wordmark">Trading <span>Lab</span></span>
    </a>
    <nav tlNavigation></nav>
    <form tlLookup></form>
    <p>DANE SYNTETYCZNE</p>
    <div class="top-actions public-top-actions">
      <div class="desktop-layout-picker" role="group" aria-label="Układ panelu na komputerze">
        @for(item of variants;track item[0]){
          <button type="button" class="layout-variant-button" data-ui-control="toggle" [attr.aria-pressed]="desktopLayout()===item[0]" (click)="model.selectLayout(item[0])">{{item[1]}}</button>
        }
      </div>
      <label class="compact-layout-picker" title="Układ panelu">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M10 10v10"/></svg>
        <select #desktop data-ui-control="select" aria-label="Układ na komputerze" [value]="desktopLayout()" (change)="select(desktop.value)">
          @for(item of variants;track item[0]){<option [value]="item[0]">{{item[1]}}</option>}
        </select>
      </label>
      <button type="button" class="layout-width-button" data-ui-control="icon" aria-label="Pełna szerokość panelu" [attr.aria-pressed]="model.store.fullWidth()"
        [title]="model.store.fullWidth()?'Przywróć marginesy boczne':'Rozciągnij panel do krawędzi'" (click)="model.toggleWidth()">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path [attr.d]="model.store.fullWidth()?'M5 10v4m14-4v4':'M8 8v8m8-8v8'"/></svg>
      </button>
      <button type="button" data-ui-control="icon" aria-label="Przełącz motyw" (click)="model.toggleTheme()"><tl-icon [name]="themeIcon()"/></button>
    </div>
  </header>
  <header #mobileHeader class="mobile-topbar mobile-topbar-transform">
    <button class="mobile-search-trigger" type="button" data-ui-control="button" aria-label="Wyszukaj instrument" (click)="model.showSearch()">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><span>Wyszukaj instrument</span>
    </button>
    <label class="mobile-layout-picker">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" [attr.rx]="edge(model.store.layout())?0:3"/><path d="M8 10l4 4 4-4"/></svg>
      <select #mobile data-ui-control="select" aria-label="Układ panelu" [value]="model.store.layout()" (change)="select(mobile.value)">
        @for(item of variants;track item[0]){<option [value]="item[0]">{{item[1]}}</option>}<option value="nastepny-z-boksami">Następny z boksami</option>
      </select>
    </label>
    <button class="mobile-theme" data-ui-control="icon" type="button" aria-label="Przełącz motyw" (click)="model.toggleTheme()"><tl-icon [name]="themeIcon()"/></button>
  </header>`})
export class Header implements AfterViewInit {
  readonly model=inject(Workspace);
  readonly mobileHeader=viewChild.required<ElementRef<HTMLElement>>('mobileHeader');
  readonly edge=isEdgeLayout;readonly variants=variants;
  desktopLayout=()=>layoutForViewport(this.model.store.layout(),false);
  themeIcon=()=>this.model.store.theme()==='dark'?'sun':'moon';
  select(value:string){this.model.selectLayout(value as LayoutVariant);}
  ngAfterViewInit(){this.model.header=this.mobileHeader().nativeElement;}
}

@Component({selector:'aside[tlRail]',imports:[NavIcon],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{class:'sidebar workspace-left-rail public-analytics-sidebar','aria-label':'Lewy panel Trading Lab'},template:`
    <div class="workspace-rail-head">
      <div class="workspace-rail-brand">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg><strong>Twoja przestrzeń</strong>
      </div>
      <button type="button" class="workspace-rail-control" data-ui-control="icon" [title]="icons()?'Rozwiń lewy panel':'Zwiń lewy panel do ikon'" aria-label="Tylko ikony w lewym panelu" [attr.aria-pressed]="icons()" (click)="model.toggleRail()">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path [attr.d]="icons()?'M8 5v14m4-10 3 3-3 3':'M10 5v14m6-10-3 3 3 3'"/></svg>
      </button>
    </div>
    <nav aria-label="Nawigacja przestrzeni">
      @for(item of model.destinations;track item.kind){
        <a class="nav" [class.active]="model.isActive(item.kind)" [href]="model.href(model.paths[item.kind])" [attr.aria-current]="model.isActive(item.kind)?'page':null"
        [attr.aria-label]="item.label" [title]="item.label" (click)="model.open($event,model.paths[item.kind])"><tl-icon [name]="item.kind"/><span class="workspace-rail-label">{{item.label}}</span></a>
      }
    </nav>
    @if(!icons()){
      <div class="workspace-rail-shortcuts"><div class="nav-caption">POPULARNE RYNKI</div>
        @for(symbol of model.popular;track symbol){
          <a [title]="symbol" [attr.aria-label]="symbol" [href]="model.href(model.marketPath(symbol))" (click)="model.open($event,model.marketPath(symbol))">
            <span class="workspace-rail-coin" aria-hidden="true">
              @switch(symbol){
                @case('BTCUSDT'){<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#ee901d"/><path transform="rotate(13 12 12)" fill="#fff" fill-rule="evenodd" d="M7 6h2V4h1.7v2h1.5V4H14v2.1c4.4.7 4.2 4.4 2.2 5.3 2.9.9 2.5 5.9-2.2 6.4V20h-1.8v-2h-1.5v2H9v-2H6.5l.5-2h1.4V8H7zm4 2v3c4.7.3 4.9-3.3 0-3zm0 4.7v3.2c5.8.4 5.9-3.6 0-3.2Z"/></svg>}
                @case('ETHUSDT'){<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#6078d7"/><path fill="#fff" d="M12 3 6.6 12 12 15.1l5.4-3.1zM6.6 13l5.4 7.7 5.4-7.7-5.4 3.2z"/><path fill="#2f4494" opacity=".42" d="M12 3v12.1l5.4-3.1zM12 16.2v4.5l5.4-7.7z"/></svg>}
                @default{<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#15151c"/><path fill="#38dfb3" d="M7.5 6.5h11L16 9H5z"/><path fill="#7fa7ec" d="M5 10.7h11l2.5 2.5h-11z"/><path fill="#bc7cf5" d="M7.5 15h11L16 17.5H5z"/></svg>}
              }
            </span>
            <span>{{symbol.slice(0,-4)}}<span class="rail-quote"> / {{symbol.slice(-4)}}</span></span>
          </a>
        }
        <a class="workspace-watch-more" [href]="model.href('/rynki')" (click)="model.open($event,'/rynki')"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>Cały katalog w Rynkach</a>
      </div>
    }`})
export class Rail {readonly model=inject(Workspace);icons=()=>this.model.store.rail()==='icons';}
