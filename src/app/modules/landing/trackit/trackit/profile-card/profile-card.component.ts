import { Component, Input, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

interface ProfileField {
  keyJson: string;
  label: string;
  value: any;
  type: string;
}

@Component({
  selector: 'app-trackit-profile-card',
  templateUrl: './profile-card.component.html',
  styleUrls: ['./profile-card.component.scss']
})
export class TrackitProfileCardComponent implements OnChanges {
  @Input() profile: any = null;
  @Input() photoUrl: string | null = null;
  @Input() loading: boolean = false;
  @Input() error: boolean = false;
  @Input() profileFields: Map<string, ProfileField> = new Map();

  safePhotoUrl: SafeUrl | null = null;

  constructor(
    private _changeDetectorRef: ChangeDetectorRef,
    private _sanitizer: DomSanitizer
  ) {}

  get photoUrlString(): string | null {
    if (this.safePhotoUrl) {
      // Extract the actual URL from SafeUrl
      return (this.safePhotoUrl as any).changingThisBreaksApplicationSecurity || null;
    }
    return null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['photoUrl']) {
      const newUrl = changes['photoUrl'].currentValue;
      console.log('Profile card - photoUrl changed:', newUrl ? newUrl.substring(0, 50) + '...' : 'null');
      
      if (newUrl && typeof newUrl === 'string') {
        // Bypass security for image URLs (data URLs or blob URLs)
        try {
          this.safePhotoUrl = this._sanitizer.bypassSecurityTrustUrl(newUrl);
          console.log('Safe photo URL created - type:', typeof this.safePhotoUrl, 'value:', this.safePhotoUrl ? (this.safePhotoUrl as any).changingThisBreaksApplicationSecurity?.substring(0, 50) + '...' : 'null');
        } catch (error) {
          console.error('Error creating safe URL:', error);
          this.safePhotoUrl = null;
        }
      } else {
        this.safePhotoUrl = null;
      }
      this._changeDetectorRef.markForCheck();
      this._changeDetectorRef.detectChanges();
    }
    if (changes['loading']) {
      this._changeDetectorRef.detectChanges();
    }
  }

  getFieldValue(keyJson: string): string {
    const field = this.profileFields.get(keyJson);
    if (!field || !field.value) {
      return '-';
    }

    // Handle special cases
    if (field.type === 'CHECKBOX') {
      try {
        const values = JSON.parse(field.value);
        return Array.isArray(values) ? values.join(', ') : field.value;
      } catch {
        return field.value;
      }
    }

    return field.value;
  }

  getStatusColor(): string {
    const status = this.profile?.status;
    if (status === 'COLLECTE_TERMINEE') return 'text-green-600';
    if (status === 'COLLECTE_EN_COURS') return 'text-orange-600';
    if (status === 'VALIDE') return 'text-blue-600';
    return 'text-gray-600';
  }

  getStatusBgColor(): string {
    const status = this.profile?.status;
    if (status === 'COLLECTE_TERMINEE') return 'bg-green-50';
    if (status === 'COLLECTE_EN_COURS') return 'bg-orange-50';
    if (status === 'VALIDE') return 'bg-blue-50';
    return 'bg-gray-50';
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

