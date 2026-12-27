import { GITHUB_PROFILE } from './siteData';

// Add a public account URL to "profile" when ready. Until then the footer
// explicitly identifies the link as the platform's front page.
export const social = {
  github:    { name: 'GitHub',    profile: GITHUB_PROFILE,             home: 'https://github.com/' },
  twitter:   { name: 'X / Twitter', profile: 'https://x.com/RockyBabcock', home: 'https://x.com/' },
  stackoverflow: { name: 'Stack Overflow', profile: '', home: 'https://stackoverflow.com/' },
  linkedin:  { name: 'LinkedIn',  profile: '', home: 'https://linkedin.com/' },
  reddit:    { name: 'Reddit',    profile: '', home: 'https://www.reddit.com/' },
  discord:   { name: 'Discord',   profile: '', home: 'https://discord.com/' },
  telegram:  { name: 'Telegram',  profile: '', home: 'https://t.me/' },
  instagram: { name: 'Instagram', profile: '', home: 'https://instagram.com/' },
  youtube:   { name: 'YouTube',   profile: '', home: 'https://youtube.com/' },
  spotify:   { name: 'Spotify',   profile: '', home: 'https://open.spotify.com/' },
} as const;

export type Platform = keyof typeof social;

export const socialGroups = [
  { en: 'Community', zh: '开发与社区', ids: ['github', 'stackoverflow', 'linkedin', 'reddit', 'discord'] },
  { en: 'Social & audio', zh: '社交与影音', ids: ['twitter', 'telegram', 'instagram', 'youtube', 'spotify'] },
] as const satisfies readonly { en: string; zh: string; ids: readonly Platform[] }[];

export function socialDestination(id: Platform) {
  const { profile, home } = social[id];
  return { href: profile || home, isProfile: Boolean(profile) };
}
