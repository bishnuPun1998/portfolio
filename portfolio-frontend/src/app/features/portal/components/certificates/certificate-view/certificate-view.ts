import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Certificate, CertificateService } from '../services/certificate-service';

const LIST_ROUTE = '/portal/certificates';

@Component({
  selector: 'app-certificate-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './certificate-view.html',
  styleUrl: './certificate-view.scss',
})
export class CertificateView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly certificateService = inject(CertificateService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly certificateId = this.route.snapshot.paramMap.get('id');

  readonly certificate = signal<Certificate | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  /** 'none' = never expires, 'expired', or 'valid' */
  readonly validity = computed<'none' | 'expired' | 'valid'>(() => {
    const c = this.certificate();
    if (!c || c.doesNotExpire || !c.expiryDate) return 'none';
    return new Date(c.expiryDate).getTime() < Date.now() ? 'expired' : 'valid';
  });

  readonly validityLabel = computed(() => {
    switch (this.validity()) {
      case 'expired':
        return 'Expired';
      case 'valid':
        return 'Valid';
      default:
        return 'No expiry';
    }
  });

  ngOnInit(): void {
    if (!this.certificateId) {
      this.loading.set(false);
      this.error.set('No certificate selected.');
      return;
    }

    this.certificateService.getCertificate(this.certificateId).subscribe({
      next: (res) => {
        this.certificate.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Certificate loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This certificate could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load certificate.'),
        );
        this.loading.set(false);
      },
    });
  }

  onDelete(): void {
    const c = this.certificate();
    if (!c || !confirm(`Delete certificate "${c.title.trim()}"?`)) return;

    this.deleting.set(true);
    this.certificateService.deleteCertificate(c._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Certificate deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Certificate delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete certificate.');
        this.deleting.set(false);
      },
    });
  }
}
