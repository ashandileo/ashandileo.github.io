import { createFileRoute } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../components/ArticleShell';

const heading = 'Made with a little help.';
const description = 'Design references, dependencies, and the people behind the template.';

export const Route = createFileRoute('/credits')({
  head: () => articleHead(heading, description, '/credits/'),
  component: () => (
    <ArticleShell heading={heading} description={description} backTo="contact" footer="Attribution does not imply endorsement.">
      <section><h2>Design &amp; interaction</h2><p>Template by <a href="https://daniasyrofi.com/">Dani Asyrofi</a>. Editorial references: <a href="https://pedromarques.me/">Pedro Marques</a> and <a href="https://dahbiahmed.com/">Ahmed Dahbi</a>. <a href="https://bencho.dev/">Bencho</a> informed the continuous, interruptible motion guidelines; it is a design reference, not a bundled component.</p></section>
      <section><h2>Open-source dependencies</h2><p><a href="https://github.com/edoardolunardi/kugiri">Kugiri</a> text splitting retains its <a href="/assets/folio/enhancements/vendor/LICENSE">MIT license</a> and <a href="/assets/folio/enhancements/vendor/NOTICE.md">notice</a>. <a href="/assets/icons/HEROICONS-LICENSE.txt">Heroicons</a> retains its MIT license. Font licenses remain beside each typeface under assets/fonts; Caveat's <a href="/assets/folio/enhancements/vendor/caveat/OFL.txt">OFL</a> remains beside its binary.</p></section>
      <section><h2>Company marks</h2><p>Apple and SpaceX logos are shown only as references for fictional concepts. Sources and ownership notes are in the <a href="/assets/images/companies/NOTICE.md">company asset notice</a>. The other organisation marks are original illustrations for the sample data.</p></section>
      <section><h2>Use this template</h2><p><a href="https://github.com/daniasyrofi/syrofolio">Source and setup guide</a>. This release uses a <a href="/LICENSE">source-available license with no template resale</a>. Third-party licenses and rights already granted in earlier releases remain unchanged. Replace the demonstration name and portrait before publishing your own portfolio.</p></section>
    </ArticleShell>
  ),
});
