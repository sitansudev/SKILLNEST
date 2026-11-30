import { TYPE_LABELS } from "@/lib/utils";

// Builds an embeddable URL only for known video hosts; anything else falls back to a link.
function embedUrl(raw) {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.searchParams.get("v"))}`;
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
    if (host === "vimeo.com" && /^\/\d+$/.test(u.pathname)) return `https://player.vimeo.com/video/${u.pathname.slice(1)}`;
  } catch {}
  return null;
}

const isVideoFile = (url) => /\.(mp4|webm)(\?|$)/i.test(url);

function ExternalLink({ url, label }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary">
      {label}
    </a>
  );
}

export default function ResourceViewer({ resource }) {
  const { type, url, content, title } = resource;

  if (type === "NOTE") {
    return <div className="whitespace-pre-wrap rounded border border-line bg-white p-6 font-serif text-[1.05rem] leading-8">{content}</div>;
  }

  if (type === "VIDEO") {
    const embed = embedUrl(url);
    if (embed) {
      return (
        <div className="aspect-video overflow-hidden rounded border border-line bg-black">
          <iframe src={embed} title={title} className="h-full w-full" allow="fullscreen; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      );
    }
    if (isVideoFile(url)) return <video controls preload="metadata" className="w-full rounded border border-line bg-black" src={url} />;
  }

  if (type === "PDF") {
    return (
      <div>
        <iframe src={url} title={`${title} (PDF)`} className="h-[70vh] w-full rounded border border-line bg-white" referrerPolicy="no-referrer" />
        <p className="mt-3 text-sm text-muted">The PDF not showing? <a className="text-brand underline" href={url} target="_blank" rel="noopener noreferrer">Open it in a new tab</a>.</p>
      </div>
    );
  }

  return (
    <div className="rounded border border-line bg-white p-6">
      <p className="mb-4 text-sm text-muted">{TYPE_LABELS[type]} hosted on another site: <span className="break-all">{url}</span></p>
      <ExternalLink url={url} label={type === "DOWNLOAD" ? "Download material" : "Open resource"} />
    </div>
  );
}
