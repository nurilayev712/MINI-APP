import React, { useState, useRef } from 'react';
import { Megaphone, Image as ImageIcon, Pin, Send, Trash2, Clock, Check } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';

export function AnnouncementTab({
  announcements,
  onSendAnnouncement,
  haptic
}) {
  const { t } = useI18n();

  const [text, setText] = useState('');
  const [pin, setPin] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFilename, setPhotoFilename] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccessState, setSentSuccessState] = useState(false);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 6 * 1024 * 1024) {
      alert('Rasm hajmi 6 MB dan oshmasligi kerak');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result);
      setPhotoFilename(file.name);
      haptic?.selection();
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    setPhotoPreview(null);
    setPhotoFilename(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    haptic?.impact('medium');
    setIsSending(true);
    try {
      await onSendAnnouncement({
        text: text.trim(),
        pin,
        photoBase64: photoPreview || undefined,
        photoFilename: photoFilename || undefined
      });
      setText('');
      setPin(false);
      handleClearPhoto();
      haptic?.notification('success');

      // Deliberate brief checkmark confirmation state on real send
      setSentSuccessState(true);
      setTimeout(() => setSentSuccessState(false), 1800);
    } catch (err) {
      haptic?.notification('error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="px-0.5">
        <h1 className="text-lg font-bold text-[#EDEFF3] flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#4FD1C5]" aria-hidden="true" />
          {t('announceTitle')}
        </h1>
        <p className="text-xs text-[#8A94A6]">
          {t('announceSubtitle')}
        </p>
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flat-section p-4 space-y-4">
        <div>
          <label htmlFor="announce-text" className="text-xs font-medium text-[#EDEFF3] block mb-1.5">
            {t('announceTextLabel')}
          </label>
          <textarea
            id="announce-text"
            rows={4}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('announcePlaceholder')}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#11151C] border border-[#2A3341] text-[#EDEFF3] text-sm placeholder:text-[#8A94A6]/70 resize-none focus-ring"
          />
          <p className="text-xs text-[#8A94A6] mt-1.5">
            Format: *qalin*, _kursiv_, `kod`
          </p>
        </div>

        {/* Optional Image Upload */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {photoPreview ? (
            <div className="relative rounded-xl overflow-hidden border border-[#2A3341]">
              <img
                src={photoPreview}
                alt="Biriktirilgan rasm"
                className="w-full max-h-48 object-cover"
              />
              <button
                type="button"
                onClick={handleClearPhoto}
                aria-label="Rasmni olib tashlash"
                className="absolute top-2 right-2 p-2 rounded-xl bg-[#11151C]/90 border border-[#2A3341] text-[#EDEFF3] hover:text-[#F2545B] focus-ring"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#2A3341] bg-[#11151C] text-xs font-medium text-[#8A94A6] hover:text-[#EDEFF3] hover:border-[#4FD1C5]/50 flex items-center justify-center gap-2 transition-colors focus-ring"
            >
              <ImageIcon className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
              <span>{t('announceImageLabel')}</span>
            </button>
          )}
        </div>

        {/* Pin Toggle */}
        <label className="flex items-center justify-between p-3 rounded-xl bg-[#11151C] border border-[#2A3341] cursor-pointer">
          <div className="flex items-center gap-2.5">
            <Pin className="w-4 h-4 text-[#4FD1C5]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#EDEFF3]">
              {t('announcePinToggle')}
            </span>
          </div>
          <input
            type="checkbox"
            checked={pin}
            onChange={(e) => {
              haptic?.selection();
              setPin(e.target.checked);
            }}
            className="w-5 h-5 accent-[#4FD1C5] rounded cursor-pointer focus-ring"
          />
        </label>

        {/* Submit Button with brief checkmark state */}
        <button
          type="submit"
          disabled={isSending || !text.trim()}
          className={`w-full py-3 rounded-xl font-semibold text-sm active:scale-98 transition-all disabled:opacity-50 flex items-center justify-center gap-2 focus-ring ${
            sentSuccessState
              ? 'bg-[#34D399] text-[#11151C]'
              : 'bg-[#4FD1C5] text-[#11151C]'
          }`}
        >
          {sentSuccessState ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Yuborildi</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{isSending ? t('loading') : t('announceSubmitBtn')}</span>
            </>
          )}
        </button>
      </form>

      {/* Recent Announcements History — flat rows separated by hairline #2A3341 */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#EDEFF3] px-0.5">
          {t('announceHistory')} (<span className="font-display">{announcements.length}</span>)
        </h2>

        <div className="flat-section divide-y divide-[#2A3341] overflow-hidden">
          {announcements.length === 0 ? (
            <div className="p-8 text-center text-[#8A94A6] text-xs">
              {t('noAnnouncements')}
            </div>
          ) : (
            announcements.map((item) => (
              <div key={item.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-[#F5B544]/12 text-[#F5B544] border border-[#F5B544]/30">
                        <Pin className="w-3 h-3" aria-hidden="true" />
                        {t('pinnedBadge')}
                      </span>
                    )}
                    {item.hasPhoto && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-[#4FD1C5]/12 text-[#4FD1C5] border border-[#4FD1C5]/25">
                        <ImageIcon className="w-3 h-3" aria-hidden="true" />
                        Rasm
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#8A94A6] flex items-center gap-1 shrink-0 tabular-nums">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {new Date(item.createdAt).toLocaleString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <p className="text-sm text-[#EDEFF3] line-clamp-2 whitespace-pre-wrap">
                  {item.text}
                </p>

                <p className="text-xs text-[#8A94A6]">
                  Admin: {item.adminName || item.adminId}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
