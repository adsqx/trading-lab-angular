import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild, HostListener } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { catalog } from '../../ui/simulator';
import { catalogQuery, lastQuery } from '../../ui/market-queries';
import type { Instrument } from '../../ui/market-catalog';
import { Workspace } from './state';

@Component({selector:'form[tlLookup]',changeDetection:ChangeDetectionStrategy.OnPush,providers:[SignalStore],
  host:{class:'instrument-lookup',role:'search','(focusout)':'focusout($event)','(submit)':'submit($event)'},template:`
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>
  <input #input type="search" data-ui-control="search" aria-label="Wyszukaj instrument" role="combobox" autocomplete="off" spellcheck="false"
    aria-autocomplete="list" aria-controls="instrument-suggestions" [attr.aria-expanded]="store.open()"
    [attr.aria-activedescendant]="store.open() && results()[store.index()] ? 'instrument-option-'+store.index() : null"
    placeholder="Wyszukaj instrument" maxlength="70" [value]="store.text()" (focus)="show()" (click)="show()" (input)="change(input.value)" (keydown)="keys($event)">
  @if(store.text()) {
    <button type="button" class="lookup-clear" data-ui-control="icon" aria-label="Wyczyść wyszukiwanie" (mousedown)="$event.preventDefault()" (click)="clear()">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 5l10 10M15 5 5 15"/></svg>
    </button>
  }
  @if(!store.open()&&!store.text()){<kbd>Ctrl K</kbd>}
  @if(store.open()){
    <div class="lookup-popover" (mousedown)="$event.preventDefault()">
      <span class="lookup-caption">{{store.text().trim()?'Wyniki wyszukiwania':'Instrumenty'}}</span>
      <div id="instrument-suggestions" role="listbox" aria-label="Instrumenty">
        @for(item of results();track item.symbol;let index=$index){
          <button type="button" data-ui-control="surface" role="option" [id]="'instrument-option-'+index" tabindex="-1" [attr.aria-selected]="index===store.index()" (click)="go(item)">
            <b>{{item.symbol}}</b><span>{{item.baseAsset}} / {{item.quoteAsset}}</span>
          </button>
        } @empty {<p>Brak pasujących instrumentów</p>}
      </div>
      <button type="button" class="lookup-all" data-ui-control="button" (click)="go()">Pokaż na liście rynków</button>
    </div>
  }`})
export class Lookup {
  private readonly workspace=inject(Workspace);
  private readonly host=inject(ElementRef<HTMLFormElement>);
  readonly input=viewChild.required<ElementRef<HTMLInputElement>>('input');
  readonly store=inject(SignalStore).createStore({open:false,text:'',index:0},'lookup');
  private readonly draft=this.store.$draft;
  private readonly suggest=lastQuery(catalogQuery(catalog).suggest);
  results=()=>this.suggest(this.store.text());
  show(){this.draft.open=true;}
  dismiss(){this.draft.open=false;this.draft.index=0;}
  change(value:string){this.draft.index=0;this.draft.text=value;this.show();}
  clear(){this.change('');this.input().nativeElement.focus();}
  focusout(e:FocusEvent){if(!this.host.nativeElement.contains(e.relatedTarget as Node|null))this.dismiss();}
  submit(e:Event){e.preventDefault();this.go(this.results()[this.store.index()]);}
  go(item?:Instrument){const q=this.store.text().trim();this.dismiss();this.draft.text='';this.input().nativeElement.blur();if(item)void this.workspace.navigate(this.workspace.marketPath(item.symbol));else void this.workspace.showSearch(q);}
  keys(e:KeyboardEvent){
    if(e.key==='Escape'){e.preventDefault();this.dismiss();this.input().nativeElement.blur();return;}
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    e.preventDefault();
    if(!this.store.open()){this.show();return;}
    const size=this.results().length;
    if(size)this.draft.index=(this.store.index()+(e.key==='ArrowDown'?1:-1)+size)%size;
  }
  @HostListener('window:keydown',['$event'])
  shortcut(e:KeyboardEvent){
    if((!e.ctrlKey&&!e.metaKey)||e.key.toLowerCase()!=='k'||!this.host.nativeElement.getClientRects().length)return;
    e.preventDefault();this.input().nativeElement.focus();this.input().nativeElement.select();this.show();
  }
}
