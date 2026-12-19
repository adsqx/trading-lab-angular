import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { SummaryData } from '../../ui/workspace-summary';

@Component({
  selector:'section[tlSummary]',
  host:{ class:'card summary analytics-context-card' },
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    <div class="card-head"><b>{{data().title}}</b><span>{{data().symbol}}</span></div>
    @if (data().rows.length) {
      <dl>@for (row of data().rows; track row.label) {
        <div><dt>{{row.label}}</dt><dd>{{row.value}}</dd></div>
      }</dl>
    }
    <p class="summary-note">{{data().note}}</p>
  `
})
export class SummaryWidget {
  readonly data = input.required<SummaryData>();
}
