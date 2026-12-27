import { memo, useState } from 'react';
import { RxLinkedinLogo } from 'react-icons/rx';
import { SiBilibili, SiDiscord, SiGithub, SiInstagram, SiSpotify, SiTelegram, SiX, SiXiaohongshu, SiYoutube } from 'react-icons/si';
import { social, socialDestination, socialGroups, type Platform } from '../../data/site/social';
import { Voyage } from './Voyage';
import './colophon.css';

const marks = {
  github: SiGithub, twitter: SiX, linkedin: RxLinkedinLogo, discord: SiDiscord, telegram: SiTelegram,
  instagram: SiInstagram, youtube: SiYoutube, bilibili: SiBilibili, rednote: SiXiaohongshu, spotify: SiSpotify,
};

function DestinationMark({ profile }: { profile: boolean }) {
  return (
    <svg className="social-destination" viewBox="0 0 20 20" width="16" height="16" stroke="currentColor"
      strokeWidth="1.2" fill="none" aria-hidden="true">
      {profile ? <path d="M3 17L17 3M4 3H17V16" /> : <>
        <circle cx="10" cy="10" r="8.2" />
        <ellipse cx="10" cy="10" rx="3.6" ry="8.2" />
        <path d="M2 10H18" />
      </>}
    </svg>
  );
}

function Horizon() {
  return (
    <div className="endpaper-rule" aria-hidden="true">
      <svg viewBox="-110 -28 220 56" fill="none" stroke="currentColor">
        <path d="M-110 0H-31M31 0H110M-93-4Q-41-5 0 16Q41-5 93-4" opacity=".63" strokeWidth=".7" />
        <circle r="22" strokeDasharray="1 4" opacity=".6" />
        <path d="M0-18Q1-1 13 0Q1 1 0 18Q-1 1-13 0Q-1-1 0-18" fill="currentColor" />
        <path d="M0-8L3 0L0 8L-3 0Z" fill="#853a41" stroke="none" />
        <circle cx="-38" r="2" fill="currentColor" /><circle cx="38" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}

export const SocialColophon = memo(function SocialColophon({ chinese }: { chinese: boolean }) {
  const [hover, setHover] = useState(-1);
  const [focus, setFocus] = useState(-1);
  const selected = hover < 0 ? focus : hover;
  const platformLabel = chinese ? '平台首页' : 'Platform home';
  const profileLabel = chinese ? '个人主页' : 'Profile';

  function link(id: Platform, index: number) {
    const Icon = marks[id];
    const { href, isProfile } = socialDestination(id);
    const name = chinese && id === 'rednote' ? '小红书' : social[id].name;
    const destination = isProfile ? profileLabel : platformLabel;
    return (
      <li key={id}>
        <a data-platform={id} data-lit={selected === index} href={href} target="_blank" rel="noreferrer"
          onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(index); }}
          onPointerLeave={() => setHover(-1)}
          onFocus={() => setFocus(index)} onBlur={() => setFocus(-1)}>
          <Icon className="social-mark" aria-hidden="true" />
          <span lang={id === 'rednote' && chinese ? 'zh-CN' : 'en'}>{name}</span>
          <span className="sr-only"> · {destination}</span>
          <DestinationMark profile={isProfile} />
        </a>
      </li>
    );
  }

  return (
    <nav id="elsewhere" className="endpaper" aria-label={chinese ? '社交平台' : 'Social channels'}>
      <Horizon />
      <div className="endpaper-spread">
        <Voyage index={selected} chinese={chinese} />
        {socialGroups.map(({ en, zh, ids }, column) => (
          <div className="social-column" key={en}>
            <h3>{chinese ? zh : en}<i aria-hidden="true" /></h3>
            <ul>{ids.map((id, i) => link(id, column * 5 + i))}</ul>
          </div>
        ))}
      </div>
      <div className="social-key" aria-hidden="true">
        <DestinationMark profile />{profileLabel}
        <DestinationMark profile={false} />{platformLabel}
      </div>
    </nav>
  );
});
