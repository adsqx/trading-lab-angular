import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { ChartSurface,type ChartMode } from './surface';
import type { ChartDriver,ChartInfo,ChartOutput,ChartSeries } from '../../ui/chart-runtime';
import type { Gesture,ViewCheckpoint } from '../../ui/chart-viewport';
import { workerCanvasAvailable } from '../../ui/chart-driver';
import { exact,chartClock } from '../../ui/chart-layout';

@Component({selector:'tl-workbench',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,providers:[SignalStore],imports:[ChartSurface],template:`
<div #config class="chart-workbench" [attr.data-tall]="tall()" [attr.data-theme]="theme()">
  @if(store.mode()){
    <div class="chart-readout">
      <time>{{time()}}</time>
      <dl class="candle-legend" [attr.aria-label]="info().selected?'Wybrana świeca':'Ostatnia świeca'">
        @for(field of fields;track field[0]){<div><dt>{{field[0]}}</dt><dd>{{format(current()?.[field[1]])}}</dd></div>}
      </dl>
    </div>
    <div class="canvas-plot">
      @for(mode of modes();track mode) {
        <canvas tlSurface [mode]="mode" [series]="series()" [configNode]="config" [checkpoint]="checkpoint" [restoreFocus]="restoreFocus"
          [info]="info()" (ready)="driver=$event" (messages)="receive($event)"></canvas>
      }
      @if(!info().active){<div class="canvas-placeholder">Przygotowuję wykres…</div>}
    </div>
    <div class="chart-tools" role="group" aria-label="Narzędzia wykresu">
      <button type="button" data-ui-control="icon" aria-label="Oddal wykres" [disabled]="info().zoom<=.25" (click)="gesture({action:'zoom',factor:1/1.3})">−</button>
      <button type="button" data-ui-control="icon" aria-label="Przybliż wykres" [disabled]="info().zoom>=5" (click)="gesture({action:'zoom',factor:1.3})">+</button>
      <button type="button" data-ui-control="toggle" [attr.aria-pressed]="info().drawing" (click)="gesture({action:'draw'})">Linia</button>
      <button type="button" data-ui-control="button" aria-label="Cofnij linię" [disabled]="!info().pending&&!info().lines" (click)="gesture({action:'undo'})">Cofnij</button>
      @if(info().lines>1){<button type="button" data-ui-control="button" (click)="gesture({action:'clear'})">Wyczyść</button>}
      <button type="button" data-ui-control="button" class="chart-return" aria-label="Przywróć widok wykresu" (click)="gesture({action:'reset'})">{{info().history?'Do teraz':'Reset'}}</button>
    </div>
    @if(info().drawing){<p class="chart-draw-hint" role="status">{{info().pending?'Wskaż koniec linii.':'Wskaż początek i koniec linii.'}}</p>}
    <div class="market-strip candle-live"><span>Symulacja · {{series().interval}}</span><span>Dane syntetyczne</span></div>
  } @else {
    <p role="status" class="chart-failed">Nie udało się uruchomić wykresu. Przeglądarka nie udostępnia działającej powierzchni Canvas 2D.</p>
  }
</div>`})
export class Workbench {
  readonly series=input.required<ChartSeries>();
  readonly tall=input(false);readonly theme=input.required<string>();
  readonly surface=viewChild(ChartSurface);
  readonly fields=[['O','open'],['H','high'],['L','low'],['C','close'],['Wol.','volume']] as const;
  readonly store=inject(SignalStore).createStore<{info:ChartInfo;mode:ChartMode|null}>({
    mode:workerCanvasAvailable()?'worker':'main',info:{drawing:false,pending:false,lines:0,history:false,count:0,zoom:1}},'chart');
  readonly info=this.store.info;
  readonly modes=computed(()=>{const mode=this.store.mode();return mode?[mode]:[];});
  readonly current=computed(()=>this.info().selected??this.info().active);
  readonly time=computed(()=>{const current=this.current();return current?chartClock(current.time,this.series().interval):'—';});
  readonly format=exact;
  driver?:ChartDriver;checkpoint?:ViewCheckpoint;restoreFocus=false;
  gesture(value:Gesture){this.driver?.send({kind:'gesture',value});}
  receive(message:ChartOutput){
    if(message.kind==='fatal'){this.restoreFocus=this.surface()?.hasFocus()??false;this.driver=undefined;this.store.$draft.mode=this.store.mode()==='worker'?'main':null;return;}
    this.checkpoint=message.checkpoint??this.checkpoint;
    this.store.$draft.info=message.info;
  }
}
