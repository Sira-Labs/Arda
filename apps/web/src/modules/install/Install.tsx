import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n/I18nProvider';
import { askToInstall, isIos, useInstallWay } from '@/services/install';
import { useSession } from '@/state/session';

/** `/installieren`: the app on the home screen, step by step, this device's way first. */
export function Install() {
  const { m } = useI18n();
  const { me } = useSession();
  const way = useInstallWay();
  const guides = [
    { id: 'install-ios', title: m.install.ios, steps: m.install.iosSteps },
    { id: 'install-android', title: m.install.android, steps: m.install.androidSteps },
  ];
  if (!isIos()) guides.reverse();
  return (
    <div className="stack" style={{ gap: 20, maxWidth: 720 }}>
      <header className="stack" style={{ gap: 6 }}>
        <h1>{m.install.title}</h1>
        <p className="muted">{m.install.intro}</p>
      </header>
      {way === 'installed' && <p role="status">{m.install.installed}</p>}
      {way === 'prompt' && (
        <button
          type="button"
          className="btn btn-primary"
          style={{ alignSelf: 'flex-start' }}
          onClick={askToInstall}
        >
          {m.install.install}
        </button>
      )}
      {guides.map(({ id, title, steps }) => (
        <section key={id} className="card stack" aria-labelledby={id}>
          <h2 className="h-small" id={id}>
            {title}
          </h2>
          <ol className="stack" style={{ gap: 8, margin: 0, paddingInlineStart: 22 }}>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      ))}
      <section className="card stack" aria-labelledby="install-progress">
        <h2 className="h-small" id="install-progress">
          {m.install.progress}
        </h2>
        <p>{m.install.progressHint}</p>
        {!me && (
          <Link
            className="btn"
            to="/anmelden?zurueck=/installieren"
            style={{ alignSelf: 'flex-start' }}
          >
            {m.today.signIn}
          </Link>
        )}
      </section>
    </div>
  );
}
