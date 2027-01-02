import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n/I18nProvider';
import { storedChoice } from '@/modules/mushaf/storedChoice';
import { askToInstall, useInstallWay } from '@/services/install';

const hint = storedChoice('arda.install.hint', 'show', ['show', 'hidden']);
export const resetInstallHintForTests = hint.resetForTests;

/**
 * On Today, only where the app can be installed and is not: one quiet card, gone for good on
 * "Not now". The way stays on `/hifz` and the account page.
 */
export function InstallCard() {
  const { m } = useI18n();
  const way = useInstallWay();
  const shown = hint.use() === 'show';
  if (!shown || (way !== 'prompt' && way !== 'ios')) return null;
  return (
    <section className="card stack" aria-labelledby="install-card" style={{ gap: 8 }}>
      <h2 id="install-card">{m.install.title}</h2>
      <p className="muted" style={{ margin: 0 }}>
        {m.install.intro}
      </p>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        {way === 'prompt' ? (
          <button type="button" className="btn" onClick={askToInstall}>
            {m.install.install}
          </button>
        ) : (
          <Link className="btn" to="/installieren">
            {m.install.how}
          </Link>
        )}
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => hint.choose('hidden')}
        >
          {m.install.notNow}
        </button>
      </div>
    </section>
  );
}
