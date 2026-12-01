import { useI18n } from '@/i18n/I18nProvider';

/**
 * Credit for the text, the rules, the recitations and their timings, with links, as their
 * licences ask (ADR-0009, ADR-0011).
 */
export function MushafSources() {
  const { m } = useI18n();
  const sources: [href: string, credit: string][] = [
    ['https://tanzil.net', m.mushaf.text],
    ['https://github.com/DigitalKhatt/digitalkhatt-js', m.mushaf.textIndopak],
    ['https://github.com/cpfair/quran-tajweed', m.mushaf.rules],
    ['https://everyayah.com', m.mushaf.player.sourceAudio],
    ['https://github.com/cpfair/quran-align', m.mushaf.player.sourceTimings],
    ['https://quranicaudio.com', m.mushaf.player.sourceQuranicAudio],
    [
      'https://github.com/QUD-Technologies/quranic-universal-audio',
      m.mushaf.player.sourceQua,
    ],
  ];
  return (
    <footer className="muted mushaf-sources">
      <p className="eyebrow">{m.mushaf.sources}</p>
      {/* A list, so each credit is a line of its own and a target of its own (design
          system §9). */}
      <ul>
        {sources.map(([href, credit]) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noreferrer">
              {credit}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
