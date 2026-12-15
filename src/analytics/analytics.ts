import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { Workspace } from '../workspace/state';
import { Rail } from '../workspace/navigation';
import { Trend,priceFormat } from './trend';
import { bySymbol,rankMarket,type Rank } from '../../ui/market-queries';
import { analytics,type AnalyticsDays } from '../../ui/analytics-source';

const format=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
const compact=new Intl.NumberFormat('pl-PL',{notation:'compact',maximumFractionDigits:1});
const clock=new Intl.DateTimeFormat('pl-PL',{dateStyle:'short',timeStyle:'short'});
const labels:Record<Rank,string>={gainers:'Wzrosty',losers:'Spadki',range:'Największy zakres'};
const num=(v:number|null|undefined,fmt=format)=>typeof v==='number'&&Number.isFinite(v)?fmt.format(v):'—';
const pct=(v:number|undefined)=>typeof v==='number'&&Number.isFinite(v)?(v>0?'+':'')+num(v)+'%':'—';
const tone=(v:number|null|undefined)=>v==null?'':v>0?'gain':v<0?'loss':'';

@Component({selector:'tl-analytics',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,imports:[Rail,Trend],providers:[SignalStore],template:`
  <aside tlRail></aside>
  <main class="content analytics-page workspace-route-flow" aria-labelledby="analytics-title" aria-busy="false">
    <div class="analytics-controls"><div class="analytics-actions">
      <label>Instrument <select #symbol data-ui-control="select" [value]="store.symbol()" (change)="setSymbol(symbol.value)">
        @for(item of model.symbols;track item){<option [value]="item">{{item}}</option>}
      </select></label>
      <div role="group" aria-label="Okres" class="analytics-toggle">
        @for(days of periods;track days){<button type="button" data-ui-control="toggle" [attr.aria-pressed]="store.period()===days" (click)="setPeriod(days)">{{days}} d</button>}
      </div>
    </div></div>
    <div class="analytics-updated" role="status">Czas symulacji: {{clock.format(result().updatedAt)}}</div>
    <div class="analytics-metrics">
      <article class="analytics-metric"><span>Ostatnia cena</span><strong>{{num(selected()?.price,priceFormat)}}</strong><small>{{store.symbol()}}</small></article>
      <article class="analytics-metric"><span>Zmiana 24 h</span><strong [class]="tone(selected()?.changePct)">{{pct(selected()?.changePct)}}</strong><small>Sesja symulowana</small></article>
      <article class="analytics-metric"><span>Zakres 24 h</span><strong>{{selected()?num(selected()?.rangePct)+'%':'—'}}</strong><small>Różnica maksimum i minimum względem minimum</small></article>
      <article class="analytics-metric"><span>Obrót 24 h</span><strong>{{num(selected()?.quoteVolume,compact)}}</strong><small>W walucie kwotowania</small></article>
    </div>
    <article class="analytics-card">
      <header><div><h2>{{store.symbol()}} · historia ceny</h2><p>Zamknięte świece · {{store.period()}} d</p></div><a data-ui-control="link" [href]="model.href(model.marketPath(store.symbol()))" (click)="model.open($event,model.marketPath(store.symbol()))">Otwórz wykres</a></header>
      <div tlTrend [label]="'Historia ceny '+store.symbol()" [points]="result().history" [theme]="model.store.theme()" [revision]="revision()"></div>
      @if(result().errors['history'];as failure){<p class="analytics-note">{{failure}}</p>}
    </article>
    <article class="analytics-card">
      <header><div><h2>Skaner rynku</h2><p>Ranking notowań z ostatnich 24 h.</p></div><label>Szukaj pary <input #query type="search" data-ui-control="search" placeholder="np. ETH" [value]="store.searchText()" (input)="search(query.value)"></label></header>
      <div role="group" aria-label="Kolejność rankingu" class="analytics-toggle analytics-rank">
        @for(rank of ranks;track rank){<button type="button" data-ui-control="toggle" [attr.aria-pressed]="store.rank()===rank" (click)="setRank(rank)">{{labels[rank]}}</button>}
      </div>
      <div class="analytics-table-scroll"><table><thead><tr><th scope="col">Para</th><th scope="col">Cena</th><th scope="col">Zmiana 24 h</th><th scope="col">Zakres</th></tr></thead><tbody>
        @for(row of rows();track row.symbol){
          <tr><th scope="row"><button class="analytics-symbol" type="button" data-ui-control="button" (click)="setSymbol(row.symbol)">{{row.symbol}}</button></th><td>{{num(row.price,priceFormat)}}</td><td [class]="tone(row.changePct)">{{pct(row.changePct)}}</td><td>{{num(row.rangePct)}}%</td></tr>
        } @empty {<tr><td colspan="4">{{store.searchText()?'Nie znaleziono pasujących notowań.':'Brak notowań w tej kategorii.'}}</td></tr>}
      </tbody></table></div>
      @if(result().errors['market'];as failure){<p class="analytics-note">{{failure}}</p>}
    </article>
  </main>
  <aside class="right analytics-context workspace-route-flow" data-workspace-secondary aria-label="Kontekst analityki">
    <section class="card summary analytics-context-card">
      <div class="card-head"><b>Sesja 24 h</b><span>{{store.symbol()}}</span></div>
      <dl><div><dt>Maksimum</dt><dd>{{num(selected()?.high,priceFormat)}}</dd></div><div><dt>Minimum</dt><dd>{{num(selected()?.low,priceFormat)}}</dd></div><div><dt>Próba notowań</dt><dd>{{result().market.length?num(result().market.length)+' par':'—'}}</dd></div></dl>
      <p class="summary-note">{{selected()?'Znacznik notowania: '+clock.format(selected()!.time)+'.':'Oczekuję na notowanie wybranej pary.'}} Źródło: dane syntetyczne.</p>
    </section>
  </aside>`})
export class Analytics {
  readonly model=inject(Workspace);
  readonly store=inject(SignalStore).createStore<{symbol:string;period:AnalyticsDays;searchText:string;rank:Rank}>({symbol:'BTCUSDT',period:1,searchText:'',rank:'gainers'},'analytics');
  readonly result=computed(()=>analytics(this.store.symbol(),this.store.period()));
  readonly selected=computed(()=>bySymbol(this.result().market,this.store.symbol()));
  readonly rows=computed(()=>rankMarket(this.result().market,this.store.rank(),this.store.searchText()));
  readonly revision=computed(()=>[this.store.symbol(),this.store.period(),this.result().updatedAt].join(':'));
  readonly periods=[1,3,7] as const;readonly labels=labels;readonly ranks=Object.keys(labels) as Rank[];
  readonly num=num;readonly pct=pct;readonly tone=tone;readonly clock=clock;readonly priceFormat=priceFormat;readonly compact=compact;
  setPeriod(days:AnalyticsDays){this.store.$draft.period=days;}
  setSymbol(symbol:string){if(this.model.symbols.includes(symbol))this.store.$draft.symbol=symbol;}
  setRank(rank:Rank){this.store.$draft.rank=rank;}
  search(value:string){this.store.$draft.searchText=value;}
}
