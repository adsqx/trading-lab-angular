import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Shell } from './workspace/shell';
import { routes } from './workspace/routes';

bootstrapApplication(Shell,{ providers:[provideZonelessChangeDetection(),provideRouter(routes)] })
  .catch(error=>console.error(error));
