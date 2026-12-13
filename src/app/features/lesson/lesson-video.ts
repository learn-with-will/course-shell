import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** "Watch the 3-minute version" for "3:10"; whole minutes, at least 1. */
export function videoLabel(length?: string): string {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(length ?? '');
  if (!m) return 'Watch the video version';
  const minutes = Math.max(1, Math.round(Number(m[1]) + Number(m[2]) / 60));
  return `Watch the ${minutes}-minute version`;
}

/**
 * The privacy-enhanced embed URL for a video id, or null for anything that is not an id.
 * Only ever built from a checked id, so it is safe to trust as a resource URL.
 */
export function youtubeEmbedUrl(id: string): string | null {
  if (!YOUTUBE_ID.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
}

/**
 * A lesson's optional explainer video. Until the reader presses play it is a plain card:
 * no request goes to YouTube, so pages load as before and nothing is tracked.
 */
@Component({
  selector: 'app-lesson-video',
  template: `
    @if (playing() && embedUrl(); as url) {
      <div class="overflow-hidden rounded-2xl bg-black shadow-lift ring-1 ring-ink-200 dark:ring-ink-800">
        <iframe
          class="block aspect-video w-full"
          [src]="url"
          [title]="'Video: ' + title()"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>
      </div>
    } @else if (embedUrl()) {
      <button
        type="button"
        (click)="playing.set(true)"
        class="group flex w-full items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 text-left transition hover:-translate-y-px hover:border-brand-300 hover:shadow-lift dark:border-brand-900/60 dark:bg-brand-950/25 dark:hover:border-brand-800"
      >
        <span
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-glow transition group-hover:scale-105 dark:bg-brand-400 dark:text-ink-950"
          aria-hidden="true"
        >
          <svg class="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
        </span>
        <span class="min-w-0">
          <span class="block font-bold text-ink-900 dark:text-white">{{ label() }}</span>
          <span class="prose-muted mt-0.5 block text-sm">
            An animated explainer of this lesson@if (length()) {<span> · {{ length() }}</span>}. Plays from YouTube.
          </span>
        </span>
      </button>
    }
  `,
})
export class LessonVideo {
  private readonly sanitizer = inject(DomSanitizer);

  readonly id = input.required<string>();
  readonly length = input<string>();
  readonly title = input.required<string>();

  /** Back to the card whenever the lesson (and so the id) changes. */
  readonly playing = linkedSignal({ source: () => this.id(), computation: () => false });
  readonly label = computed(() => videoLabel(this.length()));
  readonly embedUrl = computed<SafeResourceUrl | null>(() => {
    const url = youtubeEmbedUrl(this.id());
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
}
