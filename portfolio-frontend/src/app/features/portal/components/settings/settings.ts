import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService } from './settings.service';
import { Settings, SettingsSection, ThemePreference } from './settings.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly settingsService = inject(SettingsService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly successMessage = signal('');
  readonly errorMessage = signal('');
  readonly activeTab = signal<SettingsSection>('general');

  readonly generalForm = this.fb.nonNullable.group({
    websiteName: ['', [Validators.required, Validators.maxLength(100)]],
    websiteTitle: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', Validators.maxLength(300)],
    contactEmail: ['', Validators.email],
    contactPhone: ['', Validators.maxLength(30)]
  });

  readonly seoForm = this.fb.nonNullable.group({
    metaTitle: ['', Validators.maxLength(60)],
    metaDescription: ['', Validators.maxLength(160)],
    keywordsText: [''],
    faviconUrl: ['']
  });

  readonly appearanceForm = this.fb.nonNullable.group({
    theme: ['system' as ThemePreference, Validators.required]
  });

  readonly notificationsForm = this.fb.nonNullable.group({
    newMessage: [true],
    emailNotification: [false]
  });

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.settingsService.getSettings().subscribe({
      next: ({ data }) => {
        this.generalForm.patchValue(data.general);
        this.seoForm.patchValue({
          ...data.seo,
          keywordsText: (data.seo.keywords || []).join(', ')
        });
        this.appearanceForm.patchValue(data.appearance);
        this.notificationsForm.patchValue(data.notifications);
        this.loading.set(false);
      },
      error: error => {
        this.errorMessage.set(error?.error?.message || 'Unable to load settings.');
        this.loading.set(false);
      }
    });
  }

  selectTab(tab: SettingsSection): void {
    this.activeTab.set(tab);
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  saveGeneral(): void {
    if (this.generalForm.invalid) {
      this.generalForm.markAllAsTouched();
      return;
    }
    this.save('general', this.generalForm.getRawValue());
  }

  saveSeo(): void {
    if (this.seoForm.invalid) {
      this.seoForm.markAllAsTouched();
      return;
    }
    const value = this.seoForm.getRawValue();
    this.save('seo', {
      metaTitle: value.metaTitle,
      metaDescription: value.metaDescription,
      faviconUrl: value.faviconUrl,
      keywords: value.keywordsText.split(',').map(x => x.trim()).filter(Boolean)
    });
  }

  saveAppearance(): void {
    this.save('appearance', this.appearanceForm.getRawValue());
  }

  saveNotifications(): void {
    this.save('notifications', this.notificationsForm.getRawValue());
  }

  private save(section: SettingsSection, payload: object): void {
    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');
    this.settingsService.updateSection(section, payload).subscribe({
      next: response => {
        this.successMessage.set(response.message || 'Settings saved successfully.');
        this.saving.set(false);
      },
      error: error => {
        this.errorMessage.set(error?.error?.message || 'Unable to save settings.');
        this.saving.set(false);
      }
    });
  }
}
