import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { format } from '../../ui/model';
import type { marketSnapshot } from '../../ui/simulator';

@Component({selector:'section[tlDepth]',host:{class:'card public-depth'},changeDetection:ChangeDetectionStrategy.OnPush,template:`
<header class="card-head"><b>Arkusz zleceń</b><span>Top 5 · symulacja</span></header>
  <div class="public-depth-grid">
    <div><h3>Kupno</h3>
      @for(level of quote().bids.slice(0,5);track $index){
        <div class="book-row bid"><span>{{format(level.price,10)}}</span><span>{{format(level.quantity,6)}}</span></div>
      } @empty {<p>Brak danych.</p>}
    </div>
    <div><h3>Sprzedaż</h3>
      @for(level of quote().asks.slice(0,5);track $index){
        <div class="book-row ask"><span>{{format(level.price,10)}}</span><span>{{format(level.quantity,6)}}</span></div>
      } @empty {<p>Brak danych.</p>}
    </div>
  </div>`})
export class DepthWidget {
  readonly quote = input.required<ReturnType<typeof marketSnapshot>>();
  readonly format = format;
}
