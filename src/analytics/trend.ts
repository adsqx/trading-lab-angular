import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, viewChild } from '@angular/core';
import type { AnalyticsPoint } from '../../ui/analytics-source';
import { lastQuery,trendPoints } from '../../ui/market-queries';
import { drawTrend } from '../../ui/analytics-trend';

export const priceFormat=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:10});

@Component({selector:'div[tlTrend]',host:{class:'analytics-chart-wrap'},changeDetection:ChangeDetectionStrategy.OnPush,template:`
  <canvas #plot [attr.data-theme]="theme()" [attr.data-revision]="revision()" class="analytics-trend" role="img" [attr.aria-label]="accessible()"></canvas>
  @if(clean().length<2){<p role="status">Za mało danych, żeby narysować wykres.</p>}
`})
export class Trend implements AfterViewInit {
  readonly points=input.required<AnalyticsPoint[]>();
  readonly label=input.required<string>();
  readonly theme=input.required<string>();
  readonly revision=input.required<string>();
  readonly canvas=viewChild<ElementRef<HTMLCanvasElement>>('plot');
  private readonly teardown=inject(DestroyRef);
  private readonly prepare=lastQuery(trendPoints);
  readonly clean=computed(()=>this.prepare(this.points()));
  readonly accessible=computed(()=>{const p=this.clean();return this.label()+(p.length>=2?': od '+priceFormat.format(p[0]!.price)+' do '+priceFormat.format(p.at(-1)!.price):': brak wystarczających danych');});
  private paint=()=>{const el=this.canvas()?.nativeElement;if(el)drawTrend(el,this.clean(),this.theme(),priceFormat);};
  constructor(){effect(()=>this.paint());}
  ngAfterViewInit(){
    const el=this.canvas()?.nativeElement;if(!el)return;
    const resize=new ResizeObserver(this.paint);resize.observe(el);
    this.teardown.onDestroy(()=>resize.disconnect());
    this.paint();
  }
}
