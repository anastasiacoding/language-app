import { Header } from "../components/ui";

// Keep in sync with the Privacy Policy document. Fill in the controller details before publishing.
const CONTROLLER = "Anastasia Potrashkova";
const CONTACT = "hello@frenchlion.app";

export default function Privacy() {
  return (
    <div className="screen prose">
      <Header title="Privacy policy" />
      <p className="xs muted">Last updated: 20 December 2026 · Test version</p>
      <p>We collect only what the app needs to help you learn French, we never sell your data, and we show no ads.</p>

      <h2>Who we are</h2>
      <p>The app is run by {CONTROLLER}, a private individual living in France, not by a company. It’s a personal, non-commercial project: free, with no ads and no income. The GDPR still applies, and {CONTROLLER} is the data controller. Contact for privacy questions: {CONTACT}.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Account:</b> name, email, password (stored only as a secure hash).</li>
        <li><b>Learning content:</b> texts you add, saved words, favorite rules and verbs, daily goal.</li>
        <li><b>Learning results:</b> reading, translation and retelling scores, session dates and length, and the days you practiced (for your streak).</li>
        <li><b>Consents:</b> what you agreed to or withdrew, and when.</li>
        <li><b>Usage statistics, only if you turn them on:</b> which screens you open, when you finish a reading, translation or retelling and its score, grammar and word-review answers (right or wrong), time spent in the app, your device and browser type, and an approximate location from your IP address. Never your name, email or the texts you read.</li>
        <li><b>Technical:</b> IP address and browser data in our providers’ security logs.</li>
      </ul>
      <p>We do not store voice recordings or the photos you scan.</p>

      <h2>Why, and on what legal basis</h2>
      <ul>
        <li>Running your account and saving your progress: performance of a contract (GDPR Art. 6(1)(b)).</li>
        <li>Voice scoring, product news emails and usage statistics: your consent (Art. 6(1)(a)), which you can withdraw in Profile at any time.</li>
        <li>Security and fixing errors: our legitimate interest (Art. 6(1)(f)).</li>
        <li>Keeping a record of consents: legal obligation (Art. 6(1)(c)).</li>
      </ul>

      <h2>Voice, photos and translation</h2>
      <ul>
        <li><b>Voice:</b> your device’s speech recognition turns speech into text: Apple on iPhone and Safari, Google in Chrome and on Android, which may send audio to Google’s servers. We receive only the text.</li>
        <li><b>Photos:</b> text recognition runs on your device. The image never leaves your phone. The recognition model files are downloaded from the jsDelivr network the first time.</li>
        <li><b>Grammar check:</b> to check your retelling we send the text you said (never your name or email) to LanguageTool, run by LanguageTooler GmbH in Germany.</li>
        <li><b>Free books:</b> when you search Wikisource or Project Gutenberg, our server fetches the book for you, so these sites don’t see your IP address. Gallica opens in your own browser.</li>
        <li><b>Translation:</b> to translate and score your translations we send the French text (never your name or email) to MyMemory, operated by Translated srl in Italy.</li>
      </ul>

      <h2>Usage statistics</h2>
      <p>They’re off unless you turn them on, at sign-up or in Profile → Usage statistics. When they’re on, the app loads Google Tag Manager and Google Analytics 4 (Google Ireland Ltd.), which set analytics cookies (_ga) and send the events listed above to Google. Google may process this data in the United States under the EU–US Data Privacy Framework. We keep statistics for 2 months, Google signals and advertising features are turned off, and we use the data only to see which parts of the app help and which need work. Turn them off at any time: the app stops sending data and removes the analytics cookies.</p>

      <h2>How people find French Lion</h2>
      <p>To learn which links bring new learners, the site remembers, for as long as the browser tab stays open, where your visit started: the label of the link you followed or the site that sent you, the first page you opened and whether you use a phone or a computer. This stays in your browser (session storage) and is deleted when you close the tab. If you create an account, we add one anonymous line with these details and the date to our database. It contains no name, email, account id, IP address or time of day, and it isn’t linked to your account.</p>

      <h2>Who processes data for us</h2>
      <ul>
        <li><b>Supabase</b>: database and sign-in, EU (Frankfurt, Germany).</li>
        <li><b>GitHub Pages</b>: hosts the app files, United States (EU–US Data Privacy Framework).</li>
        <li><b>MyMemory (Translated srl)</b>: machine translation, Italy.</li>
        <li><b>LanguageTool (LanguageTooler GmbH)</b>: grammar check, Germany.</li>
        <li><b>Apple or Google</b>: speech recognition on your device.</li>
        <li><b>Google (Tag Manager, Analytics 4)</b>: usage statistics, only with your consent. Google Ireland Ltd., data may go to the United States (EU–US Data Privacy Framework).</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>Until you delete your account; then it is deleted immediately from the database and from backups within 30 days. Technical logs are kept by our providers for up to 90 days.</p>

      <h2>Your rights</h2>
      <ul>
        <li>Download all your data: Profile → Download my data.</li>
        <li>Delete everything: Profile → Delete account and all data.</li>
        <li>Withdraw consent: switch it off in Profile.</li>
        <li>Access, rectification, restriction and objection: write to {CONTACT}.</li>
        <li>Complain to the CNIL (cnil.fr) or your local data protection authority.</li>
      </ul>

      <h2>Credits</h2>
      <ul>
        <li>Word genders, plurals, English meanings and English → French dictionary: Wiktionary, via kaikki.org and github.com/Vuizur/Wiktionary-Dictionaries (CC BY-SA 4.0).</li>
        <li>Word frequencies: Lexique 3.83 by Boris New and Christophe Pallier, lexique.org (CC BY-SA 4.0).</li>
        <li>Pronunciations (IPA): ipa-dict by open-dict-data, github.com/open-dict-data/ipa-dict (MIT licence).</li>
        <li>Font: Montserrat (SIL Open Font License).</li>
      </ul>

      <h2>Age and storage</h2>
      <p>The app is for people aged 15 and over. It stores a sign-in token and a few settings in your browser so you stay signed in. These are strictly necessary. Analytics cookies are set only if you turn on usage statistics. We use no advertising cookies.</p>
    </div>
  );
}
