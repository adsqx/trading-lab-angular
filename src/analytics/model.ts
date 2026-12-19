import { computed, inject, Injectable } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { bySymbol, rankMarket, type Rank } from '../../ui/market-queries';
import { analytics, type AnalyticsDays } from '../../ui/analytics-source';

/** The routed widgets and persistent context rail observe one selection. */
@Injectable()
export class AnalyticsModel {
  readonly store = inject(SignalStore).createStore<{symbol:string; period:AnalyticsDays; searchText:string; rank:Rank}>(
    {symbol:'BTCUSDT', period:1, searchText:'', rank:'gainers'}, 'analytics');
  readonly result = computed(() => analytics(this.store.symbol(), this.store.period()));
  readonly selected = computed(() => bySymbol(this.result().market, this.store.symbol()));
  readonly rows = computed(() => rankMarket(this.result().market, this.store.rank(), this.store.searchText()));
  readonly revision = computed(() => [this.store.symbol(), this.store.period(), this.result().updatedAt].join(':'));
}
