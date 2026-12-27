import { useReadingLanguage } from '../../hooks/useReadingLanguage';
import { memo } from 'react';
import { ChapterArc } from '../ceremony/ChapterArc';
import { MoonlitSky } from '../ceremony/MoonlitSky';
import { RxGithubLogo, RxReader, RxCode } from 'react-icons/rx';
import type { SiteData } from '../../types';
import { GITHUB_PROFILE, SITE_REPOSITORY } from '../../data/site/siteData';
import { BLOG_PAGES, BLOG_URL } from '../../data/site/blog';
import { letters } from '../../data/site/correspondence';
import { BackToTopButton } from './BackToTopButton';
import { ContactAddress } from './ContactAddress';
import { FooterSignature } from './FooterSignature';
import { Observatory } from './Observatory';
import { Postcard } from './Postcard';
import './contact.css';

interface FooterProps {
  siteData?: SiteData | null;
  onNavigateRoute?: (path: string) => void;
}

export const FOOTER_DATA = [
  {
    title: 'Elsewhere',
    data: [
      { name: 'Rocky Blog', icon: RxReader, link: BLOG_URL },
      { name: 'GitHub', icon: RxGithubLogo, link: GITHUB_PROFILE },
      { name: 'Site source', icon: RxCode, link: SITE_REPOSITORY },
    ],
  },
];

export const Footer = memo(function Footer({ siteData, onNavigateRoute }: FooterProps) {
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
        <ChapterArc chapter="contact" />
        <section className="contact-invitation" aria-labelledby="contact-heading">
          <div className="contact-kicker">
            <span>04</span><i aria-hidden="true" />{t.section}
            <button type="button" lang={zh ? 'en' : 'zh-CN'} onClick={switchLanguage}>{zh ? 'EN' : '中文'}</button>
          </div>
          <h2 id="contact-heading">{zh ? <>写封<em>信吧</em></> : <>get in <em>touch</em></>}</h2>
          <p className="contact-note">{available ? t.available : t.invitation}</p>
          <ContactAddress language={language} />
          <Postcard language={language} switchLanguage={switchLanguage} />
        </section>
      </div>
      <div className="contact-index">
        <div className="contact-brand">
          <a href="#home" aria-label="Rocky Babcock Portfolio Home" onClick={event => {
            if (onNavigateRoute) {
              event.preventDefault();
              onNavigateRoute('/');
            }
          }}>
            <span className="rb-monogram" aria-hidden="true" />
          </a>
          <span>© {new Date().getFullYear()} Rocky Babcock</span>
        </div>
        <nav aria-label={zh ? '博客与代码' : 'Writing and code'} className="contact-links">
          {FOOTER_DATA.flatMap(group => group.data.map(({ name, link }) => (
            <a key={link} href={link === BLOG_URL ? BLOG_PAGES[language] : link} target="_blank" rel="noreferrer">
              {link === SITE_REPOSITORY ? t.source : name}
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 14L14 2M2 2H14V14" />
              </svg>
            </a>
          )))}
        </nav>
        <div className="contact-end">
          <FooterSignature />
          <BackToTopButton label={t.back} />
        </div>
      </div>
    </footer>
  );
});

export default Footer;
