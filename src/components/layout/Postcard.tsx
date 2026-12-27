import { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '../../data/site/siteData';
import { draftLink, letters, NOTE_LIMIT, type LetterLocale } from '../../data/site/correspondence';
import { CelestialDial } from '../ceremony/CelestialDial';
import { ObservatoryEngraving } from './ObservatoryEngraving';
import './postcard.css';

interface PostcardProps {
  lastWork?: string;
  language: LetterLocale;
  switchLanguage: () => void;
}

function Postmark() {
  return (
    <div className="postmark" aria-hidden="true">
      <div className="rose-stamp"><span>B 612</span></div>
      <div className="postmark-ink">
        <CelestialDial crest />
        <svg viewBox="-55 -55 110 110" fill="none" stroke="currentColor">
          <path id="postal-inscription" d="M-32 0A32 32 0 0 1 32 0" stroke="none" />
          <text textAnchor="middle" fill="currentColor" stroke="none">
            <textPath href="#postal-inscription" startOffset="50%">ROCKY BABCOCK</textPath>
          </text>
          <path d="M-32 7Q-26 34 0 34T32 7M-25 14H25" strokeWidth=".7" />
          <path d="M-6-15A16 16 0 1 0 14 4A14 14 0 0 1-6-15ZM8-16Q8-8 14-8Q8-7 8 0Q7-7 1-8Q7-8 8-16" fill="currentColor" />
          {[0, 6, 12].map(y => <path key={y} d="M42 -4 Q55 -11 69 -4 T97 -4 T125 -4" transform={`translate(0 ${y})`} />)}
        </svg>
      </div>
    </div>
  );
}

export function Postcard({ lastWork, language, switchLanguage }: PostcardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  // Only a visitor's explicit selection can add a title. Opening another
  // work must not silently change a draft already in progress.
  const [reference, setReference] = useState<string>();
  const work = reference ?? lastWork;
  const [topic, setTopic] = useState(2);
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<'noteCopied' | 'selectNote' | null>(null);
  const t = letters[language];
  const zh = language === 'zh-CN';

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(message);
      if (dialog.current?.open && field.current?.value === message) setFeedback('noteCopied');
    } catch {
      if (!dialog.current?.open) return;
      field.current?.focus();
      field.current?.select();
      setFeedback('selectNote');
    }
  }

  return (
    <>
      <button className="write-card" type="button" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <svg width="38" height="38" viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M4 42Q18 29 35 12M11 35Q8 21 22 12Q23 15 21 19L26 10Q35 6 44 5Q42 15 38 20L29 23L36 22Q26 33 11 35Z" />
          <path d="M14 31Q14 23 18 18M16 29Q23 28 29 24M25 20L29 11M29 17L39 13M10 42H39" />
        </svg>
        <span>{message || reference ? t.resume : t.write}</span>
        <svg width="42" height="16" viewBox="0 0 42 16" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 8H39M32 1L39 8L32 15" />
        </svg>
      </button>
      <dialog ref={dialog} className="postcard" aria-labelledby="postcard-title" aria-describedby="postcard-handoff"
        onClose={() => setFeedback(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="card-sheet">
          <header>
            <h2 id="postcard-title">{t.title}</h2>
            <ObservatoryEngraving />
            <button type="button" onClick={switchLanguage} lang={zh ? 'en' : 'zh-CN'}>{zh ? 'EN' : '中文'}</button>
            <button type="button" className="card-close" onClick={() => dialog.current?.close()} aria-label={t.close}>
              <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 2L18 18M2 18L18 2" />
              </svg>
            </button>
          </header>
          <div className="card-columns">
            <aside>
              <Postmark />
              <div className="recipient">
                <small>{t.to}</small>
                <p>Rocky Babcock</p>
                <span>{CONTACT_EMAIL}</span>
              </div>
            </aside>
            <div className="card-body">
              <fieldset>
                <legend>{t.subject}</legend>
                {t.topics.map((label, i) => (
                  <button type="button" key={i} aria-pressed={i === topic} onClick={() => setTopic(i)}>{label}</button>
                ))}
              </fieldset>
              {work && (
                <button type="button" className="card-reference" aria-pressed={Boolean(reference)}
                  onClick={() => setReference(reference ? undefined : work)}>
                  <svg width="19" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.3"
                    strokeLinecap="round" fill="none" aria-hidden="true">
                    <path d="M14 9L7 16A4 4 0 0 1 1.5 10.2L9.5 2.2A5 5 0 0 1 16.7 9.4L8 18" />
                    <path d="M13.7 9.2L8 14.8A2.1 2.1 0 0 1 5 11.8L12 4.8" />
                  </svg>
                  <span>{zh ? '主题中提及' : 'Include in subject'} <em lang="en">{work}</em></span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d={reference ? 'M2 8L6 12L14 3' : 'M2 8H14M8 2V14'} />
                  </svg>
                </button>
              )}
              <textarea ref={field} value={message} placeholder={t.examples[topic]} aria-label={t.message}
                maxLength={NOTE_LIMIT} rows={4} autoComplete="off"
                onChange={event => { setMessage(event.target.value); setFeedback(null); }} />
              <div className="card-controls">
                <button type="button" disabled={!message.trim()} onClick={copyNote}>{t.copyNote}</button>
                <span role="status">{feedback ? t[feedback] : ''}</span>
                <small>{message.length} / {NOTE_LIMIT}</small>
              </div>
            </div>
          </div>
          <div className="card-actions">
            <p id="postcard-handoff">{t.handoff}</p>
            <a href={draftLink(language, topic, message, reference)}>
              {t.open}
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 14L14 2M3 2H14V13" />
              </svg>
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
