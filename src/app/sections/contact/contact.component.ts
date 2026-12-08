import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CONTACT_ENDPOINT, PROFILE, SOCIALS } from '../../data/portfolio.data';
import { LanguageService } from '../../core/language.service';
import { AnalyticsService } from '../../core/analytics.service';

const SEND_TIMEOUT_MS = 15000;

type Status = 'idle' | 'sending' | 'success' | 'error';
type Topic = 'JOB' | 'PROJECT' | 'FREELANCE' | 'OTHER';

/** Topic labels used in the email you receive (always English, whatever the site language). */
const TOPIC_LABEL: Record<Topic, string> = {
  JOB: 'Job offer',
  PROJECT: 'Project',
  FREELANCE: 'Freelance',
  OTHER: 'Other',
};

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
})
export class ContactComponent {
  readonly profile = PROFILE;
  readonly socials = SOCIALS.filter((s) => s.label !== 'Email');
  readonly status = signal<Status>('idle');
  readonly copied = signal(false);
  readonly topics: Topic[] = ['JOB', 'PROJECT', 'FREELANCE', 'OTHER'];
  private readonly fb = inject(FormBuilder);
  private readonly lang = inject(LanguageService);
  private readonly analytics = inject(AnalyticsService);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    company: ['', [Validators.maxLength(120)]],
    topic: ['JOB' as Topic],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(4000)]],
    // Honeypot: real visitors never see or fill this field.
    website: [''],
  });

  invalid(name: 'name' | 'email' | 'company' | 'message'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  async submit(): Promise<void> {
    if (this.status() === 'sending') return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (v.website) {
      // Bot filled the honeypot – pretend everything worked.
      this.status.set('success');
      return;
    }

    this.status.set('sending');
    // Without a timeout a hanging request would leave the button on "Sending…" forever.
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), SEND_TIMEOUT_MS);
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        signal: abort.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          company: v.company || '—',
          topic: TOPIC_LABEL[v.topic],
          message: v.message,
          site_language: this.lang.current(),
          _subject: `Portfolio · ${TOPIC_LABEL[v.topic]} – ${v.name}${v.company ? ' (' + v.company + ')' : ''}`,
          _replyto: v.email,
          _template: 'table',
          _captcha: 'false',
        }),
      });
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.success === true || data.success === 'true');
      this.status.set(ok ? 'success' : 'error');
      if (ok) {
        this.analytics.track('contact_sent', v.topic);
        this.form.reset({ topic: 'JOB' });
      }
    } catch {
      this.status.set('error');
    } finally {
      clearTimeout(timeout);
    }
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.analytics.track('copy_email');
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }
}
