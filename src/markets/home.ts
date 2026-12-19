import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Panel } from '../chart/panel';
import { Pulse } from './pulse';

@Component({selector:'tl-home',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,
  imports:[Panel,Pulse],template:`
    <div class="public-demo-content"><section tlPulse></section><tl-market-panel/></div>
  `})
export class Home {}
