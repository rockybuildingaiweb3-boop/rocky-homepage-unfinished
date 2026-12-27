import { GITHUB_PROFILE } from './siteData';

// Add a public account URL to "profile" when ready. Until then the footer
// explicitly identifies the link as the platform's front page.
export const social = {
  github:    { name: 'GitHub',    profile: GITHUB_PROFILE,             home: 'https://github.com/' },
  twitter:   { name: 'X / Twitter', profile: 'https://x.com/RockyBabcock', home: 'https://x.com/' },
  linkedin:  { name: 'LinkedIn',  profile: '', home: 'https://linkedin.com/' },
  discord:   { name: 'Discord',   profile: '', home: 'https://discord.com/' },
  telegram:  { name: 'Telegram',  profile: '', home: 'https://t.me/' },
  instagram: { name: 'Instagram', profile: '', home: 'https://instagram.com/' },
  youtube:   { name: 'YouTube',   profile: '', home: 'https://youtube.com/' },
  bilibili:  { name: 'Bilibili',  profile: '', home: 'https://www.bilibili.com/' },
  rednote:   { name: 'RedNote',   profile: '', home: 'https://www.xiaohongshu.com/' },
  spotify:   { name: 'Spotify',   profile: '', home: 'https://open.spotify.com/' },
} as const;

export type Platform = keyof typeof social;

export const socialGroups = [
  { en: 'Community', zh: '开发与社区', ids: ['github', 'twitter', 'linkedin', 'discord', 'telegram'] },
  { en: 'Social & audio', zh: '影像与声音', ids: ['instagram', 'youtube', 'bilibili', 'rednote', 'spotify'] },
] as const satisfies readonly { en: string; zh: string; ids: readonly Platform[] }[];

export function socialDestination(id: Platform) {
  const { profile, home } = social[id];
  return { href: profile || home, isProfile: Boolean(profile) };
}
