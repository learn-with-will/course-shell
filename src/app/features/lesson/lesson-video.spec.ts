import { videoLabel, youtubeEmbedUrl } from './lesson-video';

describe('videoLabel', () => {
  it('rounds the length to whole minutes', () => {
    expect(videoLabel('3:10')).toBe('Watch the 3-minute version');
    expect(videoLabel('2:45')).toBe('Watch the 3-minute version');
    expect(videoLabel('12:00')).toBe('Watch the 12-minute version');
  });

  it('never says 0 minutes', () => {
    expect(videoLabel('0:20')).toBe('Watch the 1-minute version');
  });

  it('falls back when the length is missing or malformed', () => {
    expect(videoLabel()).toBe('Watch the video version');
    expect(videoLabel('190s')).toBe('Watch the video version');
  });
});

describe('youtubeEmbedUrl', () => {
  it('builds a youtube-nocookie embed URL from an id', () => {
    expect(youtubeEmbedUrl('aB3_x-9Kq0Z')).toBe(
      'https://www.youtube-nocookie.com/embed/aB3_x-9Kq0Z?autoplay=1&rel=0&modestbranding=1',
    );
  });

  it('refuses anything that is not an 11-character id', () => {
    expect(youtubeEmbedUrl('https://youtu.be/aB3_x-9Kq0Z')).toBeNull();
    expect(youtubeEmbedUrl('aB3_x-9Kq0')).toBeNull();
    expect(youtubeEmbedUrl('aB3_x-9Kq0Z"><script>')).toBeNull();
  });
});
