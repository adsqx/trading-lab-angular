import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Workspace } from './state';
@Component({selector:'tl-orders',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,template:`<div class="public-demo-content"><a data-ui-control="link" class="public-action" [href]="model.href('/rynki')" (click)="model.open($event,'/rynki')">Przejdź do rynków</a></div>`})
export class Orders {readonly model=inject(Workspace);}
