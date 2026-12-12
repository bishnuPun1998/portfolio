import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicProject } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-projects-grid',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './projects-grid.html',
  styleUrl: './projects-grid.scss',
})
export class ProjectsGrid {
  readonly projects = input.required<PublicProject[]>();
  readonly username = input.required<string>();

  protected readonly activeCategory = signal('All');

  protected readonly categories = computed(() => [
    'All',
    ...new Set(this.projects().map((p) => p.category).filter(Boolean)),
  ]);

  protected readonly visible = computed(() => {
    const category = this.activeCategory();
    return category === 'All' ? this.projects() : this.projects().filter((p) => p.category === category);
  });

  protected select(category: string): void {
    this.activeCategory.set(category);
  }
}
