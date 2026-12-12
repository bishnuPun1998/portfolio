import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { PublicCertificate } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-certificates',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './certificates.html',
  styleUrl: './certificates.scss',
})
export class Certificates {
  readonly items = input.required<PublicCertificate[]>();
}
