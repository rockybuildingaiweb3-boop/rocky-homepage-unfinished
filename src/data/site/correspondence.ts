import { CONTACT_EMAIL } from './siteData';

export const letters = {
  en: {
    section: 'Correspondence',
    invitation: 'Tell me about your team, a project you have in mind, or the piece that caught your eye.',
    available: 'I’m available for select architecture and full-stack creative engineering projects.',
    write: 'Write a postcard', resume: 'Continue writing',
    copy: 'Copy email', copied: 'Email copied', manual: 'Address selected. Copy it manually.',
    close: 'Close postcard', title: 'Postcard', to: 'To', subject: 'Subject', message: 'Your note',
    topics: ['A role', 'A project', 'Say hello'],
    subjects: ['A role on our team', 'A project together', 'Hello, Rocky'],
    examples: ['Hi Rocky, we’re looking for someone to…', 'Hi Rocky, I’m building…', 'Hi Rocky, I saw your gallery and…'],
    handoff: 'Send in your email app. Reloading or leaving clears this draft.',
    clear: 'Clear', undo: 'Undo', cleared: 'Undo before closing or editing.',
    open: 'Open in Mail', copyNote: 'Copy note', noteCopied: 'Note copied', selectNote: 'Note selected. Copy it manually.',
    source: 'Site source', back: 'Back to top',
  },
  'zh-CN': {
    section: '通信', invitation: '想听听你的团队正在做什么，也欢迎你聊聊心里的项目，或是展厅里让你驻足的那件作品。',
    available: '我可以参与合适的架构设计和全栈创意开发项目。',
    write: '写一张明信片', resume: '继续写明信片',
    copy: '复制邮箱', copied: '邮箱已复制', manual: '已选中邮箱，请手动复制。',
    close: '关闭明信片', title: '明信片', to: '收件人', subject: '主题', message: '留言',
    topics: ['职位邀请', '项目合作', '打个招呼'],
    subjects: ['来自团队的职位邀请', '一起做个项目', 'Rocky，你好'],
    examples: ['Rocky，你好。我们团队正在寻找一位…', 'Rocky，你好。我正在做一个…', 'Rocky，你好。今天在你的展厅里…'],
    handoff: '请在邮件应用里确认并发送。刷新或离开网页后，草稿将清空。',
    clear: '清空', undo: '撤销', cleared: '已清空。关闭或重新编辑前可撤销。',
    open: '打开邮件应用', copyNote: '复制正文', noteCopied: '正文已复制', selectNote: '已选中正文，请手动复制。',
    source: '本站源码', back: '回到顶部',
  },
} as const;

export type LetterLocale = keyof typeof letters;
export const NOTE_LIMIT = 180;

// Show exactly the subject handed to the visitor's mail application.
export function draftSubject(language: LetterLocale, topic: number, work?: string) {
  const subject = letters[language].subjects[topic] ?? letters[language].subjects[2];
  const title = work?.replace(/[\r\n]+/g, ' ').trim();
  return title ? subject + ' · ' + title : subject;
}

export function draftLink(language: LetterLocale, topic: number, message: string, work?: string) {
  const body = message.trim().replace(/\r\n?|\n/g, '\r\n');
  // URLSearchParams handles pasted unpaired surrogates. Mail clients need %20 for spaces.
  const fields = new URLSearchParams({ subject: draftSubject(language, topic, work) });
  if (body) fields.set('body', body);
  return `mailto:${CONTACT_EMAIL}?${fields.toString().replace(/\+/g, '%20')}`;
}
