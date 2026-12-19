import { DepthWidget } from '../chart/depth';
import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SignalStore } from '@adsq/angular-signal-store';
import { AnalyticsModel } from '../analytics/model';
import { sessionSummary, workspaceSummary } from '../../ui/workspace-summary';
import { Workspace } from './state';
import { Header, Navigation, Rail } from './navigation';
import { WorkspaceHeading } from './heading';
import { SummaryWidget } from './summary';

@Component({
  selector:'trading-lab',
  changeDetection:ChangeDetectionStrategy.OnPush,
  imports:[RouterOutlet, Header, Navigation, Rail, WorkspaceHeading, SummaryWidget, DepthWidget],
  providers:[SignalStore, AnalyticsModel],
  template:`
    <div class="shell public-demo" [attr.data-route]="model.kind()" [attr.data-theme]="model.store.theme()"
      [attr.data-left-rail]="model.store.rail()"
      [attr.data-desktop-width]="!model.store.phone()&&model.store.fullWidth()?'full':null"
      [attr.data-ui-layout]="model.mode()==='wczesniejszy'?'wczesniejszy':'obecny'" [attr.data-layout-surface]="model.edge()?'edge-to-edge':null"
      [attr.data-mobile-cards]="model.store.phone()&&model.mode()==='nastepny-z-boksami'?true:null"
      [attr.data-header]="model.store.compact()?'compact':'expanded'">
      <tl-header/>
      <div class="workspace-page-frame">
        <div class="layout workspace-panel" [class.bottom-sheet]="model.sheet()" [class.instrument-sheet]="model.sheet()"
          [attr.data-sheet-height]="model.sheet()?'near-full':null" [attr.data-sheet-radius]="model.sheet()?'large':null"
          [attr.role]="model.sheet()?'region':null" [attr.aria-labelledby]="model.sheet()?model.heading().id:null"
          (keydown.escape)="onEscape($event)">
          <aside tlRail></aside>
          <div #viewport class="workspace-scroll" tabindex="0" role="region" aria-label="Obszar roboczy Trading Lab" (scroll)="model.onScroll()">
            <div class="workspace-grid" data-context>
              <div tlWorkspaceHeading></div>
              <main class="content workspace-main" [attr.aria-labelledby]="model.heading().id"><router-outlet/></main>
              <aside class="right workspace-context" data-mobile-visible aria-label="Kontekst rynku">
                <section tlSummary [data]="summary()"></section>
                @if (model.kind() === "home" || model.kind() === "instrument") { <section tlDepth [quote]="model.market()"></section> }
              </aside>
            </div>
          </div>
          @if (model.sheet()) {
            <div class="bottom-sheet-footer"><footer class="market-sheet-trade public-sheet-note">Symulacja · bez składania zleceń</footer></div>
          }
        </div>
      </div>
      <nav tlNavigation [mobile]="true"></nav>
    </div>
  `
})
export class Shell implements AfterViewInit {
  readonly model = inject(Workspace);
  private readonly analysis = inject(AnalyticsModel);
  private readonly viewport = viewChild.required<ElementRef<HTMLDivElement>>('viewport');
  readonly summary = computed(() => {
    const kind = this.model.kind();
    return kind === 'analytics'
      ? sessionSummary(this.analysis.store.symbol(), this.analysis.selected(), this.analysis.result().market.length)
      : workspaceSummary(kind, this.model.symbol(), this.model.market());
  });

  ngAfterViewInit() { this.model.panel = this.viewport().nativeElement; }

  onEscape(event:Event) {
    if (this.model.sheet() && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      this.model.close();
    }
  }
}
