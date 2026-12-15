import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Workbench } from './workbench';
import { Workspace } from '../workspace/state';
import type { ChartInterval } from '../../ui/market-stream';
import { format,tone } from '../../ui/model';

@Component({selector:'tl-market-panel',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,imports:[Workbench],template:`
<section class="card graph public-demo-graph" aria-label="Wykres rynku">
  <header class="card-head"><b>{{model.symbol()}}</b><span role="status">Cena: symulacja</span></header>
  <div class="price">
    <strong>{{format(model.market().lastPrice,10)}}</strong><small>{{model.selected()?.quoteAsset}}</small>
    <span [class]="tone(model.market().priceChangePercent)">{{model.market().priceChangePercent==null?'—':format(model.market().priceChangePercent)+'%'}}</span>
    <small class="mobile-quote-state" role="status">symulacja</small>
  </div>
  <section class="terminal-chart" [attr.aria-label]="'Notowania '+model.symbol()">
    <div class="chart-toolbar" role="group" aria-label="Interwał wykresu">
      @for(interval of intervals;track interval){<button type="button" data-ui-control="toggle" [attr.aria-pressed]="model.store.interval()===interval" (click)="model.setInterval(interval)">{{interval}}</button>}
    </div>
    @for(item of series();track item.symbol+item.interval){<tl-workbench [series]="item" [tall]="model.sheet()" [theme]="model.store.theme()"/>}
  </section>
  <div class="market-strip">
    <span>24H MAX <b>{{format(model.market().highPrice)}}</b></span>
    <span>24H MIN <b>{{format(model.market().lowPrice)}}</b></span>
    <span>OBRÓT 24H <b>{{format(model.market().quoteVolume,0)}}</b></span>
  </div>
</section>
<section class="card public-depth">
  <header class="card-head"><b>Arkusz zleceń</b><span>Top 5 · symulacja</span></header>
  <div class="public-depth-grid">
    <div><h3>Kupno</h3>
      @for(level of model.market().bids.slice(0,5);track $index){
        <div class="book-row bid"><span>{{format(level.price,10)}}</span><span>{{format(level.quantity,6)}}</span></div>
      } @empty {<p>Brak danych.</p>}
    </div>
    <div><h3>Sprzedaż</h3>
      @for(level of model.market().asks.slice(0,5);track $index){
        <div class="book-row ask"><span>{{format(level.price,10)}}</span><span>{{format(level.quantity,6)}}</span></div>
      } @empty {<p>Brak danych.</p>}
    </div>
  </div>
</section>`})
export class Panel {
  readonly model=inject(Workspace);readonly format=format;readonly tone=tone;
  readonly intervals:readonly ChartInterval[]=['1s','30s','1m','5m','15m'];
  readonly series=computed(()=>[{symbol:this.model.symbol(),interval:this.model.store.interval()}]);
}
