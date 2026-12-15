import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output } from '@angular/core';
import type { ChartDriver,ChartInfo,ChartOutput,ChartSeries } from '../../ui/chart-runtime';
import { createWorkerDriver } from '../../ui/chart-driver';
import type { Gesture,ViewCheckpoint } from '../../ui/chart-viewport';
import type { ChartPalette } from '../../ui/chart-canvas';

export type ChartMode='worker'|'main';
const shortcuts:Record<string,Gesture>={
  ArrowLeft:{action:'step',by:-1},ArrowRight:{action:'step',by:1},'+':{action:'zoom',factor:1.3},
  '=':{action:'zoom',factor:1.3},'-':{action:'zoom',factor:1/1.3},Escape:{action:'escape'},
  Home:{action:'reset'},Enter:{action:'place'},Delete:{action:'undo'},
};

@Component({selector:'canvas[tlSurface]',changeDetection:ChangeDetectionStrategy.OnPush,template:'',host:{
  class:'chart worker-chart',role:'application',tabindex:'0','[attr.aria-label]':'label()','[attr.data-renderer]':'mode()',
  '[attr.data-visible-bars]':'info().count','[attr.data-history]':'info().history','[attr.data-line-count]':'info().lines',
  '(pointerdown)':'down($event)','(pointermove)':'move($event)','(pointerup)':'up($event)',
  '(pointercancel)':'cancel()','(pointerleave)':'leave()','(keydown)':'key($event)',
}})
export class ChartSurface implements AfterViewInit {
  readonly mode=input.required<ChartMode>(); readonly series=input.required<ChartSeries>();
  readonly checkpoint=input<ViewCheckpoint>(); readonly configNode=input.required<HTMLDivElement>();
  readonly info=input.required<ChartInfo>(); readonly restoreFocus=input(false);
  readonly messages=output<ChartOutput>();
  readonly ready=output<ChartDriver>();
  private readonly canvas=inject(ElementRef<HTMLCanvasElement>).nativeElement;
  private readonly destroy=inject(DestroyRef);
  private driver?:ChartDriver;
  private drag?:{id:number;x:number;y:number;last:number;moved:boolean};
  label=()=>`Wykres świec ${this.series().symbol}, ${this.series().interval}. Strzałki wybierają świecę, plus i minus zmieniają skalę. Enter ustawia punkt linii. Home wraca do bieżącej ceny.`;
  private send(value:Gesture){this.driver?.send({kind:'gesture',value});}
  private pointer(event:PointerEvent,action:'select'|'move'){const rect=this.canvas.getBoundingClientRect();this.send({action,x:event.clientX-rect.left,y:event.clientY-rect.top});}
  down(e:PointerEvent){
    if(!e.isPrimary||e.button!==0)return;
    this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,moved:false};
    this.canvas.setPointerCapture(e.pointerId);
  }
  move(e:PointerEvent){
    if(!e.isPrimary)return;
    const drag=this.drag;
    if(!drag){if(e.pointerType==='mouse')this.pointer(e,'move');return;}
    if(drag.id!==e.pointerId||(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5))return;
    drag.moved=true;
    if(this.info().drawing)this.pointer(e,'move');else this.send({action:'pan',delta:e.clientX-drag.last});
    drag.last=e.clientX;
  }
  up(e:PointerEvent){if(this.drag?.id!==e.pointerId)return;if(!this.drag.moved||this.info().drawing)this.pointer(e,'select');this.drag=undefined;}
  cancel(){this.drag=undefined;this.leave();}
  leave(){if(!this.drag)this.send({action:'leave'});}
  key(e:KeyboardEvent){
    if(e.altKey||e.ctrlKey||e.metaKey||!Object.hasOwn(shortcuts,e.key))return;
    if(e.key==='Escape'&&!this.info().selected&&!this.info().drawing)return;
    e.preventDefault();e.stopPropagation();this.send(shortcuts[e.key]!);
  }
  ngAfterViewInit(){
    let disposed=false;
    let sizeObserver:ResizeObserver|undefined;
    let configObserver:MutationObserver|undefined;
    const config=this.configNode();
    const update=()=>{
      if(disposed)return;
      const css=getComputedStyle(this.canvas),get=(key:string)=>css.getPropertyValue('--'+key).trim();
      const palette:ChartPalette={muted:get('muted'),ink:get('ink'),accent:get('accent'),negative:get('negative'),positive:get('positive'),rail:get('rail'),border:get('border')};
      const width=this.canvas.clientWidth,height=this.canvas.clientHeight;
      if(width>0&&height>0)this.driver?.send({kind:'config',size:{width,height,tall:config.dataset.tall==='true',dpr:Math.min(3,devicePixelRatio||1)},palette});
    };
    const wheel=(e:WheelEvent)=>{if(e.shiftKey&&e.deltaY){e.preventDefault();this.send({action:'zoom',x:e.clientX-this.canvas.getBoundingClientRect().left,factor:e.deltaY>0?1/1.2:1.2});}};
    const emit=(event:ChartOutput)=>{if(!disposed)this.messages.emit(event);};
    this.destroy.onDestroy(()=>{
      disposed=true; this.driver?.dispose(); sizeObserver?.disconnect(); configObserver?.disconnect();
      window.removeEventListener('resize',update);this.canvas.removeEventListener('wheel',wheel);
    });
    const mount=async()=>{
      if(this.mode()==='worker')this.driver=createWorkerDriver(this.canvas,this.series(),emit);
      else {
        if(this.restoreFocus())this.canvas.focus({preventScroll:true});
        const {createChartRuntime}=await import('../../ui/chart-runtime');
        if(disposed)return;
        const context=this.canvas.getContext('2d');
        if(!context)return emit({kind:'fatal'});
        this.driver=createChartRuntime(context,this.series(),emit,this.checkpoint());
      }
      this.ready.emit(this.driver);
      if(typeof ResizeObserver!=='undefined'){sizeObserver=new ResizeObserver(update);sizeObserver.observe(this.canvas);}
      configObserver=new MutationObserver(update);configObserver.observe(config,{attributes:true,attributeFilter:['data-theme','data-tall']});
      window.addEventListener('resize',update);this.canvas.addEventListener('wheel',wheel,{passive:false});
      update();
    };
    void mount().catch(()=>queueMicrotask(()=>emit({kind:'fatal'})));
  }
  hasFocus(){return document.activeElement===this.canvas;}
}
