import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { PublicEducation } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './education.html',
  styleUrl: './education.scss',
})
export class Education {
  readonly items = input.required<PublicEducation[]>();
}
