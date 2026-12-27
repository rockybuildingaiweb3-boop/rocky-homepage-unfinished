import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { memo } from 'react';
import { MoonlitSky } from '../ceremony/MoonlitSky';
import type { SiteData } from '../../types';
import { SITE_REPOSITORY } from '../../data/site/siteData';
import { BLOG_PAGES } from '../../data/site/blog';
import { letters } from '../../data/site/correspondence';
import { BackToTopButton } from './BackToTopButton';
import { ContactAddress } from './ContactAddress';
import { SocialColophon } from './SocialColophon';
import { Observatory } from './Observatory';
import { Postcard } from './Postcard';
import './contact.css';

interface FooterProps {
  siteData?: SiteData | null;
  lastWork?: string;
  onReplay?: () => void;
  onNavigateRoute?: (path: string) => void;
}

function CreditLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M2 14L14 2M2 2H14V14" />
      </svg>
    </a>
  );
}

export const Footer = memo(function Footer({ siteData, lastWork, onNavigateRoute, onReplay }: FooterProps) {
  const [language, setLanguage] = useReadingLanguage();
  const t = letters[language];
  const zh = language === 'zh-CN';
  const switchLanguage = () => setLanguage(zh ? 'en' : 'zh-CN');
  const available = siteData?.availablity_date && siteData.availablity_date !== 'TBD';

  return (
    <footer id="contact" tabIndex={-1} aria-label={zh ? '联系与页脚' : 'Footer & Contact'} lang={language}>
      <MoonlitSky light="dusk" />
      <div className="contact-letter">
        <Observatory />
        <section className="contact-invitation" aria-labelledby="contact-heading">
          <div className="contact-kicker">
            <span>04</span><i aria-hidden="true" />{t.section}
            <button type="button" lang={zh ? 'en' : 'zh-CN'} onClick={switchLanguage}>{zh ? 'EN' : '中文'}</button>
          </div>
          <h2 id="contact-heading">{zh ? <>写封<em>信吧</em></> : <>get in <em>touch</em></>}</h2>
          <p className="contact-note">{available ? t.available : t.invitation}</p>
          <ContactAddress language={language} />
          <Postcard lastWork={lastWork} language={language} switchLanguage={switchLanguage} />
        </section>
      </div>
      <SocialColophon chinese={zh} />
      <div className="contact-index">
        <div className="contact-brand">
          <a href="#home" aria-label={zh ? '回到 Rocky Babcock 首页' : 'Rocky Babcock Portfolio Home'} onClick={event => {
            if (onNavigateRoute) {
              event.preventDefault();
              onNavigateRoute('/');
            }
          }}>
            <span className="rb-monogram" aria-hidden="true" />
          </a>
          <span>© {new Date().getFullYear()} <span lang="en">Rocky Babcock</span></span>
        </div>
        <nav aria-label={zh ? '博客与代码' : 'Writing and code'} className="contact-links">
          <CreditLink href={BLOG_PAGES[language]} label={zh ? 'Rocky 博客' : 'Rocky Blog'} />
          {onReplay && <button className="endpaper-replay" type="button" onClick={onReplay}
            aria-label={zh ? '重播开场' : 'Replay opening'} title={zh ? '重播开场' : 'Replay opening'}>
            <span lang="en">Fin.</span>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" stroke="currentColor" fill="none">
              <path d="M2 9A8 8 0 1 1 4 15M2 3V9H8" strokeWidth="1.3" />
            </svg>
          </button>}
          <CreditLink href={SITE_REPOSITORY} label={t.source} />
        </nav>
        <div className="contact-end">
          <BackToTopButton label={t.back} />
        </div>
      </div>
    </footer>
  );
});

export default Footer;
