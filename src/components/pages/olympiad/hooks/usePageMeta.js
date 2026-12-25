import { useEffect } from 'react';

export default function usePageMeta({ title, description, canonical, noindex = false }) {
  useEffect(() => {
    document.title = title ? `${title} | EMPA National Mathematics Olympiad` : 'EMPA National Mathematics Olympiad';
    const setMeta = (name, content) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el); }
      el.content = content;
    };
    if (description) setMeta('description', description);
    setMeta('robots', noindex ? 'noindex, nofollow, noarchive' : 'index, follow');
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = canonical;
    }
  }, [title, description, canonical, noindex]);
}