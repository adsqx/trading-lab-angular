import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Workspace } from './state';
@Component({selector:'tl-orders',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,template:`<main class="content public-demo-content workspace-route-flow"><a data-ui-control="link" class="public-action" [href]="model.href('/rynki')" (click)="model.open($event,'/rynki')">Przejdź do rynków</a></main>`})
export class Orders {readonly model=inject(Workspace);}
