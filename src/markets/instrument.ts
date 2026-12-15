import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Workspace } from '../workspace/state';
import { Panel } from '../chart/panel';
import { formatContract } from '../../ui/market-catalog';

@Component({selector:'tl-instrument',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,imports:[NgTemplateOutlet,Panel],template:`
  <ng-template #heading>
    <section class="intro workspace-page-header workspace-route-intro" aria-labelledby="instrument-page-title">
      <span class="eyebrow">SYMULACJA RYNKU</span><h1 id="instrument-page-title" tabindex="-1">{{model.symbol()}}</h1>
      <p>{{contract()}} · tylko odczyt</p>
      <a class="instrument-back-link" data-ui-control="link" [href]="model.href('/rynki')" (click)="model.open($event,'/rynki')">Wszystkie rynki</a>
    </section>
  </ng-template>
  @if(hero()){
    <div class="markets-scene home-hero"><div class="home-hero-original"><ng-container *ngTemplateOutlet="heading"/></div></div>
  }
  <main class="content public-demo-content">
    @if(!model.sheet()&&!hero()){<ng-container *ngTemplateOutlet="heading"/>}
    <tl-market-panel/>
  </main>`})
export class Instrument {
  readonly model=inject(Workspace);
  hero=()=>this.model.expanded()&&!this.model.store.phone();
  contract=()=>{const item=this.model.selected();return item?formatContract(item.contractType):'Instrument';};
}
