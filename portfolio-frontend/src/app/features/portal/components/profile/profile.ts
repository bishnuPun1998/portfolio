import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TitleCasePipe } from '@angular/common';

import { Profile as ProfileModel, ProfileService } from './services/profile-service';
import { environment } from '../../../../../environments/environment';

type ProfileTab = 'personal' | 'professional' | 'social';

const SOCIAL_PLATFORMS = ['github', 'linkedin', 'portfolio', 'twitter'] as const;
const socialControl = (value = '') => new FormControl(value, { nonNullable: true });

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, TitleCasePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit, OnDestroy {
  private readonly profileService = inject(ProfileService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly activeTab = signal<ProfileTab>('personal');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  /** Last saved profile from the API (used for the sidebar + reset) */
  readonly profile = signal<ProfileModel | null>(null);

  // ---------- Files ----------
  // A File can't live in a text form control (getRawValue() would turn it into {}), so files
  // picked by the user are kept here and appended to the FormData on submit.
  readonly newImage = signal<File | null>(null);
  readonly newResume = signal<File | null>(null);
  readonly imageRemoved = signal(false);
  readonly resumeRemoved = signal(false);
  private readonly imagePreview = signal<string | null>(null); // blob: URL for the picked image

  private readonly maxImageSize = 2 * 1024 * 1024; // same limits as the server
  private readonly maxResumeSize = 5 * 1024 * 1024;
  private readonly imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

  /** Picked image (preview) -> saved image from the server -> nothing */
  readonly imageUrl = computed(() => {
    if (this.imageRemoved()) return null;
    const preview = this.imagePreview();
    if (preview) return preview;
    const fileName = this.profile()?.profileImage?.fileName;
    return fileName ? `${environment.imagePath}${fileName}` : null;
  });

  /** Name shown under the resume input: picked file, else saved file */
  readonly resumeName = computed(() => {
    const picked = this.newResume();
    if (picked) return picked.name;
    if (this.resumeRemoved()) return null;
    return this.profile()?.resume?.originalName ?? null;
  });

  /** Download link only for the already-saved resume */
  readonly savedResumeUrl = computed(() => {
    const fileName = this.profile()?.resume?.fileName;
    return fileName && !this.newResume() && !this.resumeRemoved()
      ? `${environment.resumePath}${fileName}`
      : null;
  });

  readonly initial = computed(() => this.profile()?.name?.charAt(0).toUpperCase() ?? '?');

  readonly profileForm = this.fb.group({
    name: ['', Validators.required],
    title: ['', Validators.required],
    tagline: ['', Validators.required],
    about: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    location: ['', Validators.required],
    // socialLinks: new FormRecord<FormControl<string>>({}),
    socialLinks: new FormRecord<FormControl<string>>(
      Object.fromEntries(SOCIAL_PLATFORMS.map((key) => [key, socialControl()])),
    ),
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
    this.clearPendingFiles();

    this.profileForm.patchValue({
      name: data.name,
      title: data.title,
      tagline: data.tagline,
      about: data.about,
      email: data.email,
      phone: data.phone,
      location: data.location,
    });

    this.setSocialLinks(data.socialLinks);

    this.profileForm.markAsPristine();
    this.profileForm.markAsUntouched();
  }

  // private setSocialLinks(links: Record<string, string> | undefined): void {
  //   const record = this.profileForm.controls.socialLinks;

  //   // Object.keys(record.controls).forEach((key) => record.removeControl(key));
  //   Object.keys(record.controls).forEach((key) =>
  //     (record as unknown as FormGroup).removeControl(key),
  //   );

  //   Object.entries(links ?? {}).forEach(([key, value]) => {
  //     record.addControl(key, new FormControl(value ?? '', { nonNullable: true }));
  //   });
  // }

  private setSocialLinks(links: Record<string, string> | undefined): void {
    const record = this.profileForm.controls.socialLinks;
    const saved = links ?? {};

    Object.keys(record.controls).forEach((key) =>
      (record as unknown as FormGroup).removeControl(key),
    );

    // always create every platform; fill the ones the API has a value for
    SOCIAL_PLATFORMS.forEach((key) => record.addControl(key, socialControl(saved[key] ?? '')));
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
      professional: [c.title, c.tagline],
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

    this.profileService.updateProfile(this.buildFormData()).subscribe({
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

  // ---------- FormData ----------

  /** Everything the user edited, as multipart/form-data: text fields + files + remove flags */
  private buildFormData(): FormData {
    const { socialLinks, ...fields } = this.profileForm.getRawValue();
    const formData = new FormData();

    // text fields first
    Object.entries(fields).forEach(([key, value]) => formData.append(key, value ?? ''));
    // multipart can't carry nested objects -> send socialLinks as a JSON string
    formData.append('socialLinks', JSON.stringify(socialLinks));

    // files (only when the user picked a new one)
    const image = this.newImage();
    if (image) formData.append('profileImage', image, image.name);
    const resume = this.newResume();
    if (resume) formData.append('resume', resume, resume.name);

    // "delete the saved file" flags
    if (this.imageRemoved()) formData.append('removeProfileImage', 'true');
    if (this.resumeRemoved()) formData.append('removeResume', 'true');

    return formData;
  }

  // ---------- Profile image ----------

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // lets the user pick the same file again later
    if (!file) return;

    if (!this.imageTypes.includes(file.type)) {
      this.message.set({ type: 'error', text: 'Profile image must be a JPEG, PNG or WebP file.' });
      return;
    }
    if (file.size > this.maxImageSize) {
      this.message.set({ type: 'error', text: 'Profile image must be 2 MB or smaller.' });
      return;
    }

    this.revokePreview();
    this.newImage.set(file);
    this.imagePreview.set(URL.createObjectURL(file));
    this.imageRemoved.set(false);
    this.message.set(null);
    this.profileForm.markAsDirty(); // enables Save / Reset even if no text field changed
  }

  removeImage(): void {
    this.revokePreview();
    this.newImage.set(null);
    this.imageRemoved.set(!!this.profile()?.profileImage?.fileName); // delete the saved one on Save
    this.profileForm.markAsDirty();
  }

  // ---------- Resume ----------

  onResumeSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf') {
      this.message.set({ type: 'error', text: 'Resume must be a PDF file.' });
      return;
    }
    if (file.size > this.maxResumeSize) {
      this.message.set({ type: 'error', text: 'Resume must be 5 MB or smaller.' });
      return;
    }

    this.newResume.set(file);
    this.resumeRemoved.set(false);
    this.message.set(null);
    this.profileForm.markAsDirty();
  }

  removeResume(): void {
    this.newResume.set(null);
    this.resumeRemoved.set(!!this.profile()?.resume?.fileName);
    this.profileForm.markAsDirty();
  }

  // ---------- Cleanup ----------

  /** Forget picked-but-unsaved files (after load / save / reset) */
  private clearPendingFiles(): void {
    this.revokePreview();
    this.newImage.set(null);
    this.newResume.set(null);
    this.imageRemoved.set(false);
    this.resumeRemoved.set(false);
  }

  private revokePreview(): void {
    const url = this.imagePreview();
    if (url) URL.revokeObjectURL(url);
    this.imagePreview.set(null);
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }
}
