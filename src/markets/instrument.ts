import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Panel } from '../chart/panel';

@Component({selector:'tl-instrument',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,
  imports:[Panel],template:`<div class="public-demo-content"><tl-market-panel/></div>`})
export class Instrument {}
