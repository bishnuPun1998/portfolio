import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TitleCasePipe } from '@angular/common';

import {
  Profile as ProfileModel,
  ProfileService,
  UpdateProfilePayload,
} from './services/profile-service';
import { environment } from '../../../../../environments/environment';

type ProfileTab = 'personal' | 'professional' | 'social';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, TitleCasePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly activeTab = signal<ProfileTab>('personal');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  /** Last saved profile from the API (used for the sidebar + reset) */
  readonly profile = signal<ProfileModel | null>(null);

  /** Image state is separate from the form: the image saves on its own via /profile/image */
  readonly uploading = signal(false);

  readonly imageUrl = computed(() => {
    const fileName = this.profile()?.profileImage?.fileName;
    return fileName ? `${environment.imagePath}${fileName}` : null;
  });

  private readonly maxImageSize = 2 * 1024 * 1024; // same limit as the server
  private readonly allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  readonly initial = computed(() => this.profile()?.name?.charAt(0).toUpperCase() ?? '?');

  readonly profileForm = this.fb.group({
    name: ['', Validators.required],
    title: ['', Validators.required],
    tagline: ['', Validators.required],
    about: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    location: ['', Validators.required],
    resumeUrl: ['', Validators.required],
    socialLinks: new FormRecord<FormControl<string>>({}),
  });

  get socialKeys(): string[] {
    return Object.keys(this.profileForm.controls.socialLinks.controls);
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (res) => {
        if (res.success) this.applyProfile(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Profile loading failed:', err);
        this.message.set({ type: 'error', text: 'Could not load profile.' });
        this.loading.set(false);
      },
    });
  }

  /** Single place that pushes API data into the form (load, save, reset) */
  private applyProfile(data: ProfileModel): void {
    this.profile.set(data);

    this.profileForm.patchValue({
      name: data.name,
      title: data.title,
      tagline: data.tagline,
      about: data.about,
      email: data.email,
      phone: data.phone,
      location: data.location,
      resumeUrl: data.resumeUrl,
    });

    this.setSocialLinks(data.socialLinks);

    this.profileForm.markAsPristine();
    this.profileForm.markAsUntouched();
  }

  private setSocialLinks(links: Record<string, string> | undefined): void {
    const record = this.profileForm.controls.socialLinks;

    // Object.keys(record.controls).forEach((key) => record.removeControl(key));
    Object.keys(record.controls).forEach((key) =>
      (record as unknown as FormGroup).removeControl(key),
    );

    Object.entries(links ?? {}).forEach(([key, value]) => {
      record.addControl(key, new FormControl(value ?? '', { nonNullable: true }));
    });
  }

  setTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
  }

  resetForm(): void {
    const original = this.profile();
    if (original) this.applyProfile(original);
    this.message.set(null);
  }

  /** Tab has at least one invalid, touched control -> show a marker */
  tabHasError(tab: ProfileTab): boolean {
    const c = this.profileForm.controls;
    const map: Record<ProfileTab, { invalid: boolean }[]> = {
      personal: [c.name, c.location, c.email, c.phone, c.about],
      professional: [c.title, c.tagline, c.resumeUrl],
      social: [],
    };
    return map[tab].some((ctrl) => ctrl.invalid);
  }

  isInvalid(name: keyof typeof this.profileForm.controls): boolean {
    const ctrl = this.profileForm.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.message.set({ type: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }

    this.saving.set(true);
    this.message.set(null);

    const payload: UpdateProfilePayload = this.profileForm.getRawValue();

    this.profileService.updateProfile(payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.applyProfile(res.data);
          this.message.set({ type: 'success', text: 'Profile updated successfully.' });
        }
        this.saving.set(false);
      },
      error: (err) => {
        console.error('Profile update failed:', err);
        this.message.set({
          type: 'error',
          text: err?.error?.message ?? 'Profile update failed.',
        });
        this.saving.set(false);
      },
    });
  }

  // ---------- Profile image ----------

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // lets the user pick the same file again later
    if (!file) return;

    if (!this.allowedTypes.includes(file.type)) {
      this.message.set({ type: 'error', text: 'Only JPEG, PNG or WebP images are allowed.' });
      return;
    }
    if (file.size > this.maxImageSize) {
      this.message.set({ type: 'error', text: 'Image must be 2 MB or smaller.' });
      return;
    }

    this.uploading.set(true);
    this.message.set(null);

    this.profileService.uploadImage(file).subscribe({
      next: (res) => {
        this.setImageFromResponse(res.data);
        this.message.set({ type: 'success', text: 'Profile image updated.' });
        this.uploading.set(false);
      },
      error: (err) => {
        this.message.set({ type: 'error', text: err?.error?.message ?? 'Image upload failed.' });
        this.uploading.set(false);
      },
    });
  }

  removeImage(): void {
    this.uploading.set(true);
    this.message.set(null);

    this.profileService.deleteImage().subscribe({
      next: (res) => {
        this.setImageFromResponse(res.data);
        this.message.set({ type: 'success', text: 'Profile image removed.' });
        this.uploading.set(false);
      },
      error: (err) => {
        this.message.set({ type: 'error', text: err?.error?.message ?? 'Could not remove image.' });
        this.uploading.set(false);
      },
    });
  }

  /** Update only the image. Don't call applyProfile() here, it would wipe unsaved form edits. */
  private setImageFromResponse(data: ProfileModel): void {
    this.profile.update((p) => (p ? { ...p, profileImage: data.profileImage } : p));
  }
}
