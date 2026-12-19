import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Workspace } from './state';

@Component({
  selector:'div[tlWorkspaceHeading]',
  host:{class:'workspace-heading'},
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    @let heading = model.heading();
    <section class="intro workspace-page-header" [attr.aria-labelledby]="heading.id">
      <span class="eyebrow">{{heading.eyebrow}}</span>
      <h1 [id]="heading.id" tabindex="-1">{{heading.title}}</h1>
      <p>{{heading.description}}</p>
      @if (model.sheet()) {
        <button type="button" class="market-sheet-close" data-ui-control="icon"
          aria-label="Zamknij panel instrumentu" (click)="model.close()">×</button>
      } @else if (heading.action) {
        <a class="public-action" data-ui-control="link" [href]="model.href('/rynki')"
          (click)="model.open($event,'/rynki')">{{heading.action}}</a>
      }
    </section>
  `
})
export class WorkspaceHeading {
  readonly model = inject(Workspace);
}
