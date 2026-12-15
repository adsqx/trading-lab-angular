import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Workspace } from './state';
import { Header,Navigation } from './navigation';
import { trackDesktopOverflow,trackRoundedDock } from '../../ui/rounded-dock';

@Component({selector:'trading-lab',changeDetection:ChangeDetectionStrategy.OnPush,imports:[RouterOutlet,Header,Navigation],template:`
  <div #shell class="shell public-demo" [attr.data-route]="model.kind()" [attr.data-theme]="model.store.theme()"
    [attr.data-left-rail]="model.kind()==='analytics'?model.store.rail():null"
    [attr.data-desktop-width]="!model.store.phone()&&model.store.fullWidth()?'full':null"
    [attr.data-ui-layout]="model.mode()==='wczesniejszy'?'wczesniejszy':'obecny'" [attr.data-layout-surface]="model.edge()?'edge-to-edge':null"
    [attr.data-mobile-cards]="model.store.phone()&&model.mode()==='nastepny-z-boksami'?true:null"
    [attr.data-header]="model.store.compact()?'compact':'expanded'">
    <tl-header/>
    <div #frame class="workspace-page-frame">
      <div #layer class="desktop-sheet-layer" aria-hidden="true"><div class="desktop-sheet-surface"></div></div>
      <div class="desktop-content-window">
        <div #panel class="layout" [class.bottom-sheet]="model.sheet()" [class.instrument-sheet]="model.sheet()"
          [attr.data-sheet-height]="model.sheet()?'near-full':null" [attr.data-sheet-radius]="model.sheet()?'large':null"
          [attr.role]="model.sheet()?'region':null" [attr.aria-labelledby]="model.sheet()?'market-sheet-title':null"
          [attr.tabindex]="model.store.phone()?0:null" (keydown.escape)="onEscape($event)" (scroll)="model.onScroll()">
          @if(model.sheet()){
            <div class="bottom-sheet-header">
              <header class="market-sheet-head">
                <div class="market-sheet-grip" aria-hidden="true"></div>
                <div class="market-sheet-heading">
                  <span class="market-sheet-token" aria-hidden="true">{{model.symbol()[0]}}</span>
                  <div><h1 id="market-sheet-title" tabindex="-1">{{model.symbol()}}</h1><p>Symulacja · tylko odczyt</p></div>
                </div>
                <button type="button" class="market-sheet-close" data-ui-control="icon" aria-label="Zamknij panel instrumentu" (click)="model.close()">×</button>
              </header>
            </div>
          }
          @if(model.heading();as heading){
            <div [class]="(heading.expanded?'markets-scene':'markets-classic-heading')+' workspace-heading'">
              <section [class]="'intro workspace-page-header '+(heading.expanded?'markets-legacy-copy':'market-intro')+' market-directory-heading'" [attr.aria-labelledby]="heading.id">
                <span class="eyebrow">SYMULACJA RYNKU</span><h1 [id]="heading.id" tabindex="-1">{{heading.title}}</h1>
                <div class="workspace-heading-description"><p aria-hidden="true" class="workspace-heading-reference">{{heading.referenceDescription}}</p><p class="workspace-heading-copy">{{heading.description}}</p></div>
              </section>
            </div>
          }
          <router-outlet/>
          @if(model.sheet()){
            <div class="bottom-sheet-footer"><footer class="market-sheet-trade public-sheet-note">Symulacja · bez składania zleceń</footer></div>
          }
        </div>
      </div>
    </div>
    <nav tlNavigation [mobile]="true"></nav>
  </div>`})
export class Shell implements AfterViewInit {
  readonly model=inject(Workspace);
  private readonly teardown=inject(DestroyRef);
  readonly shell=viewChild.required<ElementRef<HTMLElement>>('shell');
  readonly panel=viewChild.required<ElementRef<HTMLDivElement>>('panel');
  readonly frame=viewChild.required<ElementRef<HTMLElement>>('frame');
  readonly layer=viewChild.required<ElementRef<HTMLElement>>('layer');
  ngAfterViewInit(){
    const shell=this.shell().nativeElement;
    const panel=this.panel().nativeElement;
    this.model.panel=panel;
    this.teardown.onDestroy(trackRoundedDock(shell,panel));
    this.teardown.onDestroy(trackDesktopOverflow(shell,this.frame().nativeElement,panel,this.layer().nativeElement));
  }
  onEscape(e:Event){if(this.model.sheet()&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();this.model.close();}}
}
