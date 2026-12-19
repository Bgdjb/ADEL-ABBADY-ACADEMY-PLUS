import { ExternalLink, Film } from 'lucide-react';
import { parseMediaUrl, type MediaInfo } from '../lib/media';
import { safeUrl } from '../lib/security';

/**
 * مشغل بسيط لأي رابط فيديو مش يوتيوب: Google Drive، فيميو، فيسبوك،
 * Google Docs… كلها بتتعرض جوه المنصة بدل ما الطالب يطلع في تاب جديد.
 */
export default function AcademyMediaEmbed({
  url,
  title,
  info: givenInfo,
}: {
  url: string;
  title: string;
  info?: MediaInfo;
}) {
  const info = givenInfo || parseMediaUrl(url);
  const href = safeUrl(info.url || url);

  if (info.inline && info.embedUrl) {
    return (
      <section className="media-embed" dir="rtl">
        <div className="media-embed-frame">
          <iframe
            src={safeUrl(info.embedUrl)}
            title={title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        </div>
        <div className="media-embed-bar">
          <span className="media-embed-kind"><Film size={14} /> {info.label}</span>
          <small>{info.hint}</small>
          <a href={href} target="_blank" rel="noreferrer noopener">افتح في تاب جديد <ExternalLink size={13} /></a>
        </div>
      </section>
    );
  }

  if (!href) {
    return (
      <div className="media-embed-fallback">
        <b>الرابط مش مظبوط</b>
        <p>الصق رابط فيديو كامل يبدأ بـ https:// (يوتيوب، Google Drive، أو رابط MP4).</p>
      </div>
    );
  }

  return (
    <div className="media-embed-fallback">
      <Film size={26} />
      <b>{info.kind === 'invalid' ? 'مش عارف أشغّل الرابط ده جوه المنصة' : `المحتوى ده ${info.label} — بيتفتح في تاب جديد`}</b>
      <p>{info.hint}</p>
      <a className="primary" href={href} target="_blank" rel="noreferrer noopener">افتح الرابط <ExternalLink size={15} /></a>
    </div>
  );
}
