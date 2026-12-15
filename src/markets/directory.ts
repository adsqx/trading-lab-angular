import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Workspace } from '../workspace/state';
import { catalog, quotes, traces } from '../../ui/simulator';
import { formatContract } from '../../ui/market-catalog';
import { dailyMove,directoryPrice } from '../../ui/directory-values';
import { sparkPath } from '../../ui/sparkline';
import { tone } from '../../ui/model';

@Component({selector:'tl-directory',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,template:`
<main class="content public-demo-content" [class.workspace-route-flow]="!model.expanded()">
  <section [attr.class]="model.expanded()?'markets-directory-panel workspace-route-flow':null" aria-label="Rynki w symulatorze">
    <div class="markets-menu markets-full public-market-list">
      <header class="market-directory-head">
        <div class="directory-count"><strong>Instrumenty</strong><small aria-live="polite">{{model.store.search().trim()?model.matches().length+' / ':''}}{{total}}</small></div>
        <label class="directory-filter" for="public-market-search">
          <span class="sr-only">Szukaj instrumentu w symulatorze</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg>
          <input #query type="search" data-ui-control="search" id="public-market-search" class="market-filter" placeholder="Szukaj pary, np. ETH lub USDC" [value]="model.store.search()" autocomplete="off" maxlength="70" (input)="model.search(query.value)">
        </label>
      </header>
      <div class="market-titles"><span>Instrument</span><span class="directory-kind">Kontrakt</span><span class="directory-trace" title="24 syntetyczne próbki godzinne">Przebieg</span><span><span class="directory-wide">Ostatnia </span>cena</span><span>Zmiana 24 h</span></div>
      <ul class="markets-list" aria-label="Instrumenty w symulatorze">
        @for(item of model.matches().slice(0,model.store.limit());track item.symbol){
          @let quote=quotes.get(item.symbol);
          @let trace=path(traces.get(item.symbol)??[]);
          @let price=formatPrice(quote?.price);
          @let change=move(quote?.change);
          <li class="public-market-row">
            <a class="directory-link" [href]="model.href(model.marketPath(item.symbol))" (click)="model.open($event,model.marketPath(item.symbol))">
              <span class="directory-name"><span class="directory-mark" aria-hidden="true">{{mark(item.baseAsset)}}</span><span class="market-pair" [title]="item.symbol"><strong>{{item.baseAsset}}<span class="directory-unit"> / {{item.quoteAsset}}</span></strong><small>{{item.symbol}}</small></span></span>
              <span class="directory-kind">{{formatContract(item.contractType)}}</span>
              <span class="directory-trace" aria-hidden="true">
                @if(trace){<svg viewBox="0 0 84 28" aria-hidden="true"><path [attr.d]="trace" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>}
                @else{<span class="directory-no-trace" aria-hidden="true">—</span>}
              </span>
              <span class="market-quote" [title]="price+' '+item.quoteAsset">{{price}}</span><span [class]="'market-change '+tone(quote?.change)" [title]="change">{{change}}</span>
            </a>
          </li>
        }
      </ul>
      @if(!model.matches().length){<p role="status" class="markets-note">Nie znaleziono pasujących instrumentów.</p>}
      @if(model.matches().length>model.store.limit()){<button class="market-load-more" type="button" data-ui-control="button" (click)="model.more()">Pokaż więcej instrumentów</button>}
    </div>
  </section>
</main>`})
export class Directory {
  readonly model=inject(Workspace);readonly quotes=quotes;readonly traces=traces;readonly total=catalog.length;
  readonly formatContract=formatContract;readonly formatPrice=directoryPrice;readonly move=dailyMove;readonly tone=tone;readonly path=sparkPath;
  mark(asset:string){return Array.from(asset.replace(/^10{2,}(?=\p{L})/u,'')).slice(0,2).join('');}
}
