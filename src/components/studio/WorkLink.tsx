import { useEffect, useRef, useState } from 'react';
import { workAddress } from '../../features/scroll/workLink';
import type { StudioProject } from '../../types';

export function WorkLink({ project, chinese, onCopy }: {
  project: StudioProject; chinese: boolean; onCopy?: () => void;
}) {
  const [feedback, setFeedback] = useState<{ address: string; result: 'manual' | 'copied' }>();
  const address = workAddress(location.href, project.id, chinese);
  const result = feedback?.address === address ? feedback.result : undefined;
  const serial = useRef(0);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setFeedback(undefined);
    return () => { serial.current++; };
  }, [address]);
  useEffect(() => {
    if (result !== 'copied') return;
    const timer = window.setTimeout(() => setFeedback(undefined), 2300);
    return () => window.clearTimeout(timer);
  }, [feedback, result]);

  async function copy() {
    onCopy?.();
    const request = ++serial.current;
    try {
      await navigator.clipboard.writeText(address);
      if (serial.current === request) setFeedback({ address, result: 'copied' });
    } catch {
      if (serial.current === request) setFeedback({ address, result: 'manual' });
    }
  }

  const label = result === 'copied' ? (chinese ? '已复制' : 'Link copied')
    : result === 'manual' ? (chinese ? '手动复制' : 'Copy manually')
      : (chinese ? '复制作品链接' : 'Copy link');
  return (
    <div className="work-link" data-result={result}>
      <button type="button" onClick={copy} aria-label={label + ' · ' + project.title} title={label} ref={button}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <path d={result === 'copied' ? 'M3 13l6 6L21 5' : 'M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 1 1-7-7l3-3M8 16l8-8'} />
        </svg>
        <span>{label}</span>
      </button>
      <small className="sr-only" role="status">{result && label}</small>
      {result === 'manual' && <input aria-label={chinese ? '作品链接' : 'Project link'} readOnly value={address}
        autoFocus onFocus={e => e.currentTarget.select()} onBlur={() => setFeedback(undefined)}
        onKeyDown={e => {
          e.stopPropagation();
          if (e.key === 'Escape') {
            e.preventDefault();
            button.current?.focus({ preventScroll: true });
          }
        }} />}
    </div>
  );
}
