import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Shown at /portfolio-not-found when a /u/:username page does not exist. */
@Component({
  selector: 'app-portfolio-not-found',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class PortfolioNotFound {}
