import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { StatsComponent } from './stats.component';

/** The private /mahdenstats dashboard; main.ts loads this module instead of AppModule on that path. */
@NgModule({
  declarations: [StatsComponent],
  imports: [BrowserModule],
  bootstrap: [StatsComponent],
})
export class StatsModule {}
