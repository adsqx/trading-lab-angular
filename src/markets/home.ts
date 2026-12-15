import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Workspace } from '../workspace/state';
import { Panel } from '../chart/panel';
import { Pulse } from './pulse';

@Component({selector:'tl-home',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,imports:[NgTemplateOutlet,Panel,Pulse],template:`
  <ng-template #heading>
    <section class="intro workspace-page-header account-hero public-hero" aria-labelledby="trading-home-title">
      <span class="eyebrow">SYMULACJA RYNKU · TYLKO ODCZYT</span><h1 id="trading-home-title" tabindex="-1">Przegląd rynku</h1>
      <p>Dane syntetyczne. Ten symulator działa lokalnie i nie jest połączony z giełdą.</p>
      <a class="public-action" data-ui-control="link" [href]="model.href('/rynki')" (click)="model.open($event,'/rynki')">Przeglądaj rynki</a>
    </section>
  </ng-template>
  @if(model.expanded()){
    <div class="markets-scene home-hero"><div class="home-hero-original"><ng-container *ngTemplateOutlet="heading"/></div></div>
  }
  <main class="content public-demo-content">
    @if(!model.expanded()){<ng-container *ngTemplateOutlet="heading"/>}
    <section tlPulse></section>
    <tl-market-panel/>
  </main>`})
export class Home {readonly model=inject(Workspace);}
