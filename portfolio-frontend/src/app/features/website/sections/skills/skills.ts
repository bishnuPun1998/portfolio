import { Component, input } from '@angular/core';
import { SkillProficiency } from '../../models/public-portfolio.model';
import { SkillGroup } from '../../state/portfolio.store';

const LEVEL_PERCENT: Record<SkillProficiency, number> = {
  Beginner: 25,
  Intermediate: 50,
  Advanced: 75,
  Expert: 100,
};

@Component({
  selector: 'app-skills',
  standalone: true,
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  readonly groups = input.required<SkillGroup[]>();

  protected percent(level: SkillProficiency): number {
    return LEVEL_PERCENT[level] ?? 0;
  }
}
