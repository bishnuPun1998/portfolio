import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { PublicExperience } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-experience-timeline',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './experience-timeline.html',
  styleUrl: './experience-timeline.scss',
})
export class ExperienceTimeline {
  readonly items = input.required<PublicExperience[]>();
}
