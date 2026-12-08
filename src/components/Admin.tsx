import React, { useState } from 'react';
import { Check, Link as LinkIcon, FileText, Wand2 } from 'lucide-react';
import { WEDDING, PREFIXES, getDisplayName } from '../weddingConfig';

const buildLink = (prefix: string, name: string) => {
  const params = prefix === 'Dear' ? '' : `?prefix=${encodeURIComponent(prefix)}`;
  return `${WEDDING.siteUrl}/${encodeURIComponent(name.trim())}${params}`;
};

const buildMessage = (displayName: string, link: string) =>
  `Dear ${displayName} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groomName} & ${WEDDING.brideName}`;

const fieldClass =
  'w-full h-12 px-4 rounded-xl border border-stone-200 bg-stone-50 focus:border-[#5b9bd5] focus:ring-1 focus:ring-[#5b9bd5] outline-none transition-all';
const labelClass = 'text-xs font-medium text-stone-500 uppercase tracking-widest';

export const Admin: React.FC = () => {
  const [prefix, setPrefix] = useState<string>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<{ displayName: string; link: string; message: string } | null>(null);
  const [toast, setToast] = useState('');

  const handleGenerate = () => {
    if (!guestName.trim()) return;
    const displayName = getDisplayName(prefix, guestName);
    const link = buildLink(prefix, guestName);
    setGenerated({ displayName, link, message: buildMessage(displayName, link) });
  };

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(msg);
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef5fc] text-stone-800 p-6 md:p-12 font-sans flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 border border-[#5b9bd5]/30">
        <h1 className="text-3xl font-serif text-center mb-1 text-[#1b3f66]">Invitation Link Generator</h1>
        <p className="text-center text-sm text-stone-500 mb-8">{WEDDING.brideName} &amp; {WEDDING.groomName}</p>

        <form
          className="space-y-6"
          onSubmit={(e) => { e.preventDefault(); handleGenerate(); }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className={labelClass}>Select Prefix</label>
              <select value={prefix} onChange={(e) => setPrefix(e.target.value)} className={fieldClass}>
                {PREFIXES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className={labelClass}>Guest Name</label>
              <input
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className={fieldClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!guestName.trim()}
            className="w-full h-12 flex items-center justify-center gap-2 bg-[#1b3f66] hover:bg-[#12304f] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all"
          >
            <Wand2 className="w-4 h-4" /> Generate Link
          </button>
        </form>

        <div className="pt-6 mt-6 border-t border-stone-100 space-y-5">
          <div className="space-y-2">
            <label className={labelClass}>Greeting Preview</label>
            <p className="px-4 py-3 rounded-xl bg-[#eef5fc] text-[#1b3f66] font-serif text-lg min-h-[3rem]">
              {generated ? `Dear ${generated.displayName} ❤️` : <span className="text-stone-400 text-sm font-sans">Generate a link to see the preview</span>}
            </p>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Generated Link</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={generated?.link ?? ''}
                className="w-full h-12 px-4 rounded-xl border border-stone-200 bg-stone-50 text-stone-600 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => generated && copy(generated.link, 'Link copied!')}
                disabled={!generated}
                className="h-12 px-6 flex items-center justify-center gap-2 bg-stone-800 hover:bg-black text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium transition-all sm:min-w-[160px]"
              >
                <LinkIcon className="w-4 h-4" /> Copy Link Only
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Full Message</label>
            <textarea
              readOnly
              value={generated?.message ?? ''}
              rows={13}
              className="w-full p-4 rounded-xl border border-stone-200 bg-stone-50 text-stone-600 text-sm outline-none resize-none"
            />
            <button
              type="button"
              onClick={() => generated && copy(generated.message, 'Message copied!')}
              disabled={!generated}
              className="w-full h-12 flex items-center justify-center gap-2 bg-[#5b9bd5] hover:bg-[#4a88c0] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium shadow-lg transition-all"
            >
              <FileText className="w-5 h-5" /> Copy Full Message
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[#1b3f66] text-white px-5 py-3 rounded-full shadow-xl text-sm">
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}
    </div>
  );
};
