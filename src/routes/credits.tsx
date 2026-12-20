import { createFileRoute } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../components/shared/ArticleShell';

const heading = 'Made with a little help.';
const description = 'The template this site grew from, the tools inside it, and whose work is whose.';

export const Route = createFileRoute('/credits')({
  head: () => articleHead(heading, description, '/credits/'),
  component: () => (
    <ArticleShell heading={heading} description={description} backTo="contact" footer="Attribution does not imply endorsement.">
      <section><h2>Design &amp; template</h2><p>This site started from <a href="https://github.com/daniasyrofi/syrofolio">Syrofolio</a>, a portfolio template by <a href="https://daniasyrofi.com/">Dani Asyrofi</a>. I have since rebuilt the content, layout and features around my own work, but the foundation and much of the interaction design are Dani's. The template is used under its <a href="/LICENSE">source-available license</a>.</p></section>
      <section><h2>Open-source pieces</h2><p>Built with <a href="https://tanstack.com/start">TanStack Start</a>, <a href="https://react.dev/">React</a> and <a href="https://gsap.com/">GSAP</a>. Icons from <a href="/assets/icons/HEROICONS-LICENSE.txt">Heroicons</a> (MIT). Typefaces are Inter and Gentium Plus, each under the <a href="/assets/fonts/inter-OFL.txt">SIL Open Font License</a>, with the license files beside the fonts.</p></section>
      <section><h2>Music</h2><p>The songs in the music player belong to their artists and labels. Playback runs through the official YouTube embed; nothing is hosted here. Lyrics are shown for personal enjoyment, and rights holders can ask for removal anytime.</p></section>
      <section><h2>Company marks</h2><p>Logos of companies I have worked with are taken from their official marks and appear only to show where I worked. Client projects use renamed or unnamed clients and abstract illustrations, never their real UI. Sources are in the <a href="/assets/images/companies/NOTICE.md">company asset notice</a>.</p></section>
    </ArticleShell>
  ),
});
