import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css'],
})
export class AboutComponent {
  readonly facts = [
    { key: 'STUDY', icon: 'fa-solid fa-graduation-cap' },
    { key: 'FOCUS', icon: 'fa-solid fa-bullseye' },
    { key: 'LOOKING', icon: 'fa-solid fa-briefcase' },
    { key: 'BASE', icon: 'fa-solid fa-location-dot' },
  ];

  /** level = width of the bar in % */
  readonly languages = [
    { key: 'AR', level: 100, label: 'NATIVE' },
    { key: 'FR', level: 90, label: 'C1' },
    { key: 'EN', level: 82, label: 'B2–C1' },
    { key: 'DE', level: 72, label: 'B2 · telc' },
  ];

  readonly interests = [
    { key: 'AI', icon: 'fa-solid fa-robot' },
    { key: 'TECH', icon: 'fa-solid fa-microchip' },
    { key: 'FOOTBALL', icon: 'fa-solid fa-futbol' },
    { key: 'TENNIS', icon: 'fa-solid fa-table-tennis-paddle-ball' },
  ];
}
