import { Component } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { CERTIFICATES } from '../../data/portfolio.data';

@Component({
  selector: 'app-certificates',
  templateUrl: './certificates.component.html',
  styleUrls: ['./certificates.component.css'],
})
export class CertificatesComponent {
  readonly certs = CERTIFICATES;

  constructor(public lang: LanguageService) {}
}
