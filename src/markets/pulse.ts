import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { Workspace } from '../workspace/state';
import { pulseRanking } from '../../ui/market-queries';
import { quotes,traces } from '../../ui/simulator';
import { sparkPath } from '../../ui/sparkline';

const cover=[
  {name:'Bitcoin',hint:'BTC / USDT',tag:'01 · KURS'},
  {name:'Ethereum',hint:'ETH / USDT',tag:'02 · KURS'},
  {name:'Największe wzrosty',hint:'Zmiana 24 h',tag:'03 · MOMENTUM'},
  {name:'Największe spadki',hint:'Zmiana 24 h',tag:'04 · MOMENTUM'},
  {name:'Największy obrót',hint:'Pary rozliczane w USDT',tag:'05 · OBRÓT'},
  {name:'Szerokość rynku',hint:'Wśród odebranych notowań',tag:'06 · RYNEK'},
  {name:'Obserwowane',hint:'Przypięte instrumenty',tag:'07 · LISTA'},
  {name:'Rynek z bliska',hint:'Księga i kontrakt',tag:'08 · SZCZEGÓŁY'},
] as const;
const formats=[0,2,8].map(n=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:n}));
const num=(x:unknown)=>x==null||x===''?NaN:Number(x);

@Component({selector:'section[tlPulse]',changeDetection:ChangeDetectionStrategy.OnPush,providers:[SignalStore],host:{class:'market-pulse','aria-label':'Puls rynku'},template:`
  <div class="pulse-heading"><div><h2>Puls <span>rynku</span></h2><p>Symulacja · dane syntetyczne</p></div><span class="pulse-index" aria-live="polite">{{store.index()+1}} / {{cover.length}}</span></div>
  <div class="pulse-fan" (touchstart)="start($event)" (touchend)="end($event)" (touchcancel)="touch=undefined">
    <button type="button" data-ui-control="surface" class="pulse-peek pulse-prev" [attr.data-palette]="wrap(store.index()-1)" [attr.aria-label]="'Poprzednia karta: '+cover[wrap(store.index()-1)].name" (click)="go(-1)"></button>
    <button type="button" data-ui-control="surface" class="pulse-peek pulse-next" [attr.data-palette]="wrap(store.index()+1)" [attr.aria-label]="'Następna karta: '+cover[wrap(store.index()+1)].name" (click)="go(1)"></button>
    <article class="pulse-card" [attr.data-palette]="store.index()">
      <span class="pulse-orbit" aria-hidden="true"></span>
      <span class="pulse-label">{{meta().tag}}</span><h3>{{meta().name}}</h3>
      <p>{{store.index()===6?'Przykładowa lista':store.index()===7?model.symbol():meta().hint}}</p>
      @if(store.index()<2){
        <div class="pulse-number">{{fmt(ticker()?.price)}} <small>USDT</small>
          @if(path()){<svg viewBox="0 0 84 28" aria-hidden="true"><path [attr.d]="path()" fill="none" stroke="currentColor" stroke-width="2"/></svg>}
        </div>
        <a class="pulse-link" data-ui-control="link" [href]="model.href(model.marketPath(symbol()))" (click)="model.open($event,model.marketPath(symbol()))">Zobacz wykres <b [class]="color(ticker()?.change)">{{pct(ticker()?.change)}}</b></a>
      }
      @if([2,3,4,6].includes(store.index())){
        <ul class="pulse-rows">
          @for(item of leaders();track item.symbol){<li><a [href]="model.href(model.marketPath(item.symbol))" (click)="model.open($event,model.marketPath(item.symbol))">{{item.symbol}}</a><b [class]="store.index()===4?'':color(item.change)">{{store.index()===4?fmt(item.quoteVolume,0):pct(item.change)}}</b></li>}
          @empty{<li><span>{{data.count?'Brak pasujących notowań':'Czekam na notowania'}}</span></li>}
        </ul>
      }
      @if(store.index()===5){
        <ul class="pulse-rows"><li><span>Rośnie</span><b class="positive">{{data.count?data.rising:'—'}}</b></li><li><span>Spada</span><b class="negative">{{data.count?data.falling:'—'}}</b></li><li><span>Bez zmian</span><b>{{data.count?data.flat:'—'}}</b></li></ul>
      }
      @if(store.index()===7){
        <ul class="pulse-rows"><li><span>Spread</span><b>{{fmt(spread())}}</b></li><li><span>Cena mark</span><b>{{fmt(model.market().markPrice)}}</b></li><li><span>Funding</span><b>{{funding()}}</b></li></ul>
      }
    </article>
  </div>
  <div class="pulse-pages" role="group" aria-label="Wybór karty">
    @for(card of cover;track card.name;let index=$index){<button type="button" data-ui-control="surface" [attr.aria-label]="card.name" [attr.aria-pressed]="index===store.index()" (click)="select(index)"><span></span></button>}
  </div>`})
export class Pulse {
  readonly model=inject(Workspace);
  readonly store=inject(SignalStore).createStore({index:0},'pulse');
  readonly data=pulseRanking(quotes,new Set(this.model.symbols),this.model.popular);
  readonly cover=cover;
  readonly meta=computed(()=>cover[this.store.index()]!);
  readonly symbol=computed(()=>this.store.index()===0?'BTCUSDT':'ETHUSDT');
  readonly ticker=computed(()=>quotes.get(this.symbol()));
  readonly path=computed(()=>sparkPath(traces.get(this.symbol())??[]));
  readonly leaders=computed(()=>this.store.index()===2?this.data.up:this.store.index()===3?this.data.down:this.store.index()===4?this.data.volume:this.data.watch);
  touch?:{x:number;y:number};
  wrap(i:number){return (i+cover.length)%cover.length;}
  select(i:number){this.store.$draft.index=this.wrap(i);}
  go(delta:number){this.select(this.store.index()+delta);}
  fmt(x:unknown,max=8){return Number.isFinite(num(x))?formats[max===0?0:max===2?1:2]!.format(num(x)):'—';}
  pct(x:unknown){return Number.isFinite(num(x))?(num(x)>0?'+':'')+this.fmt(x,2)+'%':'—';}
  color(x:unknown){return num(x)>0?'positive':num(x)<0?'negative':'';}
  spread(){const book=this.model.market(),bid=num(book.bids?.[0]?.price),ask=num(book.asks?.[0]?.price);return Number.isFinite(bid)&&Number.isFinite(ask)&&ask>=bid?ask-bid:NaN;}
  funding(){return this.pct(num(this.model.market().fundingRate)*100);}
  start(e:TouchEvent){const t=e.touches[0];this.touch=t?{x:t.clientX,y:t.clientY}:undefined;}
  end(e:TouchEvent){
    const t=e.changedTouches[0]; if(!this.touch||!t)return;
    const dx=t.clientX-this.touch.x,dy=t.clientY-this.touch.y;this.touch=undefined;
    if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.25)this.go(dx<0?1:-1);
  }
}
