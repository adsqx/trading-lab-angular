import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { SignalStore } from '@adsq/angular-signal-store';
import { ChatMaker,ChatService,MessageFieldDirective } from '@adsq/chat-maker-angular';
import { explain,prompts } from '../../ui/guide';

type GuideMessage={id:string;role:'user'|'assistant';content:string;complete:boolean};
const intro:GuideMessage={id:'welcome',role:'assistant',complete:true,content:'Jak działa wykres, arkusz lub skaner? Wybierz temat albo wpisz pytanie.'};

@Component({selector:'tl-guide-chat',host:{style:'display:contents'},changeDetection:ChangeDetectionStrategy.OnPush,providers:[SignalStore],imports:[ChatMaker,MessageFieldDirective],template:`
<main class="content public-demo-content workspace-route-flow">
  <section class="demo-guide" aria-label="Lokalny przewodnik">
    <div class="guide-head"><strong>Przewodnik po rynku</strong><button type="button" data-ui-control="button" (click)="reset()">Wyczyść</button></div>
    <div #log class="guide-thread" role="log" aria-label="Wiadomości" [attr.aria-busy]="store.busy()">
      @for(epoch of epochs();track epoch){
        <chat-maker [allMessages]="store.history()" [channel]="channel" idField="id">
          <ng-template let-message>
            @if(message.role==='user'){<span>{{message.content}}</span>}
            @else{<div [messageField]="message" path="content" class="guide-answer"></div>}
          </ng-template>
        </chat-maker>
      }
    </div>
    <div class="guide-prompts">
      @for(text of prompts;track text){<button type="button" data-ui-control="button" [disabled]="store.busy()" (click)="ask(text)">{{text}}</button>}
    </div>
    <form (submit)="submit($event)">
      <input #input type="text" data-ui-control="input" autocomplete="off" [value]="store.draft()" maxlength="200" aria-label="Pytanie do przewodnika" placeholder="Zapytaj np. o spread" (input)="update(input.value)">
      <button type="submit" data-ui-control="button" [disabled]="!store.draft().trim()||store.busy()">Wyślij</button>
    </form>
    <small>Symulacja bez AI. Pytania zostają w tej karcie do wyjścia z czatu.</small>
  </section>
</main>`})
export class GuideChat {
  private readonly destroy=inject(DestroyRef);
  readonly channel=inject(ChatService).openChannel();
  readonly store=inject(SignalStore).createStore<{draft:string;busy:boolean;epoch:number;history:GuideMessage[]}>({draft:'',busy:false,epoch:0,history:[intro]},'guide');
  readonly log=viewChild.required<ElementRef<HTMLDivElement>>('log');
  readonly input=viewChild.required<ElementRef<HTMLInputElement>>('input');
  readonly chat=viewChild(ChatMaker);
  readonly prompts=prompts;
  private timer?:ReturnType<typeof setTimeout>;
  private turn=0;
  epochs=()=>[this.store.epoch()];
  constructor(){this.destroy.onDestroy(()=>{clearTimeout(this.timer);this.channel.close();});}
  reset(){
    clearTimeout(this.timer);
    this.store.$draft.busy=false;
    this.store.$draft.draft='';
    this.store.$draft.history=[intro];
    this.store.$draft.epoch++;
    this.input().nativeElement.focus();
  }
  update(value:string){this.store.$draft.draft=value;}
  submit(e:Event){e.preventDefault();this.ask(this.input().nativeElement.value);}
  ask(raw:string){
    const text=raw.trim().slice(0,200);
    if(!text||this.store.busy())return;
    this.store.$draft.draft='';
    this.store.$draft.busy=true;
    const id=String(++this.turn), reply=explain(text);
    const chunks=matchMedia('(prefers-reduced-motion: reduce)').matches?[reply]:reply.match(/[\s\S]{1,14}/gu)!;
    const log=this.log().nativeElement;
    const start=()=>{
      this.channel.addChunk({id:'q'+id,role:'user',content:text,complete:true});
      let index=0;
      const write=()=>{
        const content=chunks[index++]!,complete=index===chunks.length;
        const follow=index===1||log.scrollHeight-log.clientHeight-log.scrollTop<35;
        this.channel.addChunk({id:'a'+id,role:'assistant',content,complete});
        if(follow)requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight;});
        if(complete)this.store.$draft.busy=false;
        else this.timer=setTimeout(write,36);
      };
      write();
    };
    const recent=this.chat()?.viewMessages() as GuideMessage[]|undefined;
    if(recent&&recent.length>=21){
      this.store.$draft.history=recent.slice(-18);
      this.store.$draft.epoch++;
      this.timer=setTimeout(start,50);
    }else start();
  }
}
