import { BeforeAfter, Bar } from './BeforeAfter';

export function SsoIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'One more password for every user.',
        children: (
          <div className="ba-card ba-form"><Bar w={40} /><i className="ba-field" /><Bar w={40} /><i className="ba-field" /><span className="ba-button is-muted" /></div>
        ),
      }}
      after={{
        caption: 'Sign in with the work account IT controls.',
        children: (
          <div className="ba-card ba-form">
            <span className="ba-shield">⚿</span>
            <span className="ba-button is-wide">Sign in with work account</span>
          </div>
        ),
      }}
    />
  );
}
