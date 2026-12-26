// Homepage v2, ported from HOOOP Creatives/redesign/hooop-homepage-v2.html
// (26 Dec 2026, copy checked by Kahlo). The design file is the source of truth
// for words and layout; this file only turns it into React.
//
// Settled by Arvind, do not change: the headlines, the four practice names, a
// down arrow at every section break, the manifesto opening from the button here
// only, no client results, ASCI not credited, no em dashes, no survey-method
// paragraph (only the "Read about the study" link).
//
// Numbers: 35%, 70%, #1 and the 30/22/13/20/15 split are HOOOP's own study,
// Green Is the New Lie (split published in
// /thinking/how-indian-brands-verify-sustainability-claims). 88% Kantar
// Sustainable Transformation. 4.1% Kantar Sustainable Behaviour Ad Tracker, with
// Ad Net Zero, Q3 2026. 93% / 10% Kantar Sustainability Sector Index.
//
// Every internal link is a real <a href> (the AppLink passed in), so the
// prerendered page links the rest of the site for crawlers.
import React, { useState, useEffect, useRef } from 'react';
import './home-v2.css';

const STUDY = 'how-indian-brands-verify-sustainability-claims';

// 100 dots: these 4 light up for ads, all but these 12 for people.
const ADS = [7, 31, 58, 86];
const OFF = [3, 14, 22, 39, 45, 51, 63, 70, 77, 84, 92, 98];
// A slight wobble per dot, fixed so server and browser draw the same thing.
const WOBBLE = Array.from({ length: 100 }, (_, i) =>
  `translate(${(Math.sin(i * 12.9) * 1.2).toFixed(1)}px,${(Math.cos(i * 7.3) * 1.2).toFixed(1)}px)`
);

// Five things that help people choose: button, tag, title, line.
const FACTORS = [
  ['price', 'Price', 'A price people understand', "When people can see what the extra money buys, the better option is back in the running. It doesn't have to be the cheapest."],
  ['reach', 'Availability', 'Right there on the shelf', 'The closer the better option is to hand, the easier it is to pick. No special trip, no extra taps.'],
  ['habit', 'Familiarity', 'An easy first try', 'Refills, concentrates and repair are new habits. A small first step, and early proof that it works, makes them easier to keep.'],
  ['trust', 'Trust', 'Claims people can check', 'Good evidence that is easy to find gives people a reason to believe you. It also helps you stand out.'],
  ['clear', 'Clarity', 'Clear in a few seconds', 'A shopping decision takes seconds. One plain benefit, in everyday words, gives the better option its chance.']
];

const PRACTICES = [
  ['Marketing-Led Consulting', 'We find out what makes people choose the better option, and build the marketing around it.'],
  ['Media Sustainability', 'We measure the carbon and waste in your media plan, and show you how to bring both down.'],
  ['Policy, Advocacy & Stakeholder Engagement', 'Regulators, investors and communities decide how far a better option gets. We work with them.'],
  ['Venture Growth & Market Access', 'We take products that worked in a pilot to buyers who can scale them.']
];

const ARTICLES = [
  ['made-for-advertising-programmatic-waste-india', 'Made-for-Advertising Went From 15% of Programmatic Spend to Under 1%. Measurement Did That, Not Outrage.', 'September 2026'],
  ['sustainable-media-planning-india', 'Sustainable Media Planning in India: How Cutting Carbon Cuts Wasted Spend', 'July 2026'],
  ['circular-economy-playbook-fashion', 'Circular Fashion: How Brands Make Money Selling Less', 'July 2025']
];

const PARTNERS = [
  ['TERI SAS', 'https://www.terisas.ac.in/'],
  ['The Good Net', 'https://wearethegoodnet.com/'],
  ['Everloop', 'https://www.everloop.agency/']
];

const PRESS = [
  ['ET Brand Equity', 'https://brandequity.economictimes.indiatimes.com/news/research/advertising/ad-spends-go-green-as-the-hooop-collective-and-the-goodnet-to-launch-indias-first-esg-media-index/120510972'],
  ['afaqs!', 'https://www.afaqs.com/companies/a-study-by-the-hooop-collective-highlights-validation-claims-by-indian-brands-11100009'],
  ['Manifest', 'https://www.manifest-media.in/marketing/130226/report-flags-indian-brands-sustainability-claims-35-rely-on-interna.html'],
  ['ExchangeWire', 'https://www.exchangewire.com/blog/2025/06/13/the-hooop-collective-the-goodnet-partner-to-launch-indias-first-esg-media-index-marketplace/'],
  ['Exchange4Media', 'https://www.exchange4media.com/advertising-news/former-mirum-wpp-leaders-create-the-hooop-collective-142001.html'],
  ['IMPACT', 'https://www.impactonnet.com/more-from-impact/the-hooop-collective-and-everloopagency-launch-prvaah-to-bridge-ukindia-business-12144.html'],
  ['Media Infoline', 'https://www.mediainfoline.com/alliances/the-hooop-collective-and-everloop-launch-prvaah-to-enable-businesses-across-the-uk-and-india']
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" />
  </svg>
);

// In-page jumps. The href keeps them working with no script; the click handler
// scrolls without adding #research to the address, which the router would
// otherwise read on the back button.
const jump = (e, id) => {
  const el = typeof document !== 'undefined' && document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

const Down = ({ to, label }) => (
  <div className="scrollto">
    <a className="sdown" href={`#${to}`} onClick={(e) => jump(e, to)} aria-label={label}><Arrow /></a>
  </div>
);

export default function HomeV2({ AppLink, go, goPost, pathFor }) {
  const rootRef = useRef(null);
  const manRef = useRef(null);
  const [dotMode, setDotMode] = useState('people');
  const [factor, setFactor] = useState('price');

  // Fade-in on scroll. The .js class goes on only here, in the browser, so the
  // prerendered HTML has every section visible. Anything already on screen is
  // shown at once, so there is no flash of empty ground on load.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = [...root.querySelectorAll('.reveal')];
    if (typeof IntersectionObserver === 'undefined') return;
    const vh = window.innerHeight;
    els.forEach((el) => { if (el.getBoundingClientRect().top < vh) el.classList.add('in'); });
    root.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.1 });
    els.forEach((el) => { if (!el.classList.contains('in')) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Manifesto panel. A native <dialog>: Escape closes it and focus goes back to
  // the button. A click on the dimmed backdrop closes it too.
  useEffect(() => {
    const man = manRef.current;
    if (!man) return;
    const onClose = () => { document.documentElement.style.overflow = ''; };
    const onClick = (e) => { if (e.target === man) man.close(); };
    man.addEventListener('close', onClose);
    man.addEventListener('click', onClick);
    return () => {
      man.removeEventListener('close', onClose);
      man.removeEventListener('click', onClick);
      document.documentElement.style.overflow = '';
    };
  }, []);

  const openManifesto = () => {
    const man = manRef.current;
    if (!man || typeof man.showModal !== 'function') { go('manifesto'); return; }
    man.showModal();
    man.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
  };

  // Plain functions, not components: a component defined in here would be a new
  // type on every render, so React would remount the cards whenever a dot or a
  // factor button changed state, and they would lose their faded-in class.
  const page = (id, className, children, { key, ...extra } = {}) => (
    <AppLink key={key} href={pathFor(id)} onNavigate={() => go(id)} className={className} {...extra}>{children}</AppLink>
  );
  const post = (slug, className, children, { key, ...extra } = {}) => (
    <AppLink key={key} href={`/thinking/${slug}`} onNavigate={() => goPost(slug)} className={className} {...extra}>{children}</AppLink>
  );

  const f = FACTORS.find((x) => x[0] === factor);
  const ext = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <div className="hp2 -mx-4 sm:-mx-6 lg:-mx-20" ref={rootRef}>

      <section className="hero"><div className="w hg">
        <div>
          <h1>Better products don't <em>always</em> win.</h1>
          <p className="lede">Most people want to live more sustainably. They need options that are easy to find, easy to trust and worth the price.</p>
          <p className="claim">We apply <u>marketing science</u> to turn better options into choices people actually make.</p>
          <div className="cta">
            <a className="btn dark" href="#research" onClick={(e) => jump(e, 'research')}>See the evidence <span aria-hidden="true">&darr;</span></a>
            {page('contact', 'btn soft-b', 'Write to us')}
          </div>
        </div>
        <div className="lens"><img src="/hooop-mark-trim.png" alt="The HOOOP Collective" width="154" height="234" /></div>
      </div></section>

      <Down to="research" label="Scroll to the research" />

      <section className="band" id="research"><div className="w">
        <h2 className="reveal">We asked 150 Indian marketers how green claims get verified.</h2>
        <div className="chk reveal">
          <div className="brk"><b>35%</b><span>of claims are checked by the team itself, or not at all</span></div>
          <ul className="bar">
            <li style={{ '--v': 30 }}><i></i><b>30%</b><span>Outside certification</span></li>
            <li style={{ '--v': 22 }}><i></i><b>22%</b><span>Legal sign-off</span></li>
            <li style={{ '--v': 13 }}><i></i><b>13%</b><span>Supplier data</span></li>
            <li style={{ '--v': 20 }} className="t1"><i></i><b>20%</b><span>The team's own check</span></li>
            <li style={{ '--v': 15 }} className="t2"><i></i><b>15%</b><span>Not verified</span></li>
          </ul>
        </div>
        <div className="two reveal">
          <div><b>70%</b><p>of companies with strong credentials hold back from talking about them. There is a lot of good work nobody hears about.</p></div>
          <div><b>#1</b><p>barrier is missing data, not bad intent. That is a fixable problem.</p></div>
        </div>
        {post(STUDY, 'more-l reveal', <>Read about the study &rarr;</>, { style: { marginTop: 20 } })}
      </div></section>

      <Down to="ads" label="Scroll to what people want and what they see" />

      <section className="band" id="ads"><div className="w">
        <h2 className="reveal">People are asking to be helped. <span className="mute">Very few ads show anyone helping.</span></h2>
        <div className="ds reveal">
          <div className="pick" role="group" aria-label="Switch the dots">
            <button type="button" aria-pressed={dotMode === 'people'} onClick={() => setDotMode('people')}>
              <b>88%</b><span>of people want brands to help them be more sustainable</span><small>Kantar Sustainable Transformation</small>
            </button>
            <button type="button" aria-pressed={dotMode === 'ads'} onClick={() => setDotMode('ads')}>
              <b>4.1%</b><span>of ads show any sustainable behaviour</span><small>Kantar Sustainable Behaviour Ad Tracker, with Ad Net Zero, Q3 2026</small>
            </button>
          </div>
          <div>
            <div className="dots" aria-hidden="true">
              {WOBBLE.map((t, i) => (
                <i key={i} style={{ transform: t }} className={(dotMode === 'ads' ? ADS.includes(i) : !OFF.includes(i)) ? 'on' : undefined}></i>
              ))}
            </div>
            <p className="dcap" aria-live="polite">
              {dotMode === 'ads'
                ? 'Out of every hundred ads, about four show it. The rest is open space.'
                : 'Out of every hundred people, 88 want brands to help them do it.'}
            </p>
          </div>
        </div>
      </div></section>

      <Down to="gap" label="Scroll to caring and choosing" />

      <section className="band" id="gap"><div className="w">
        <h2 className="reveal">Caring isn't the same as choosing.</h2>
        <div className="gap">
          <div className="why" aria-live="polite">
            <small>What helps people choose: {f[1].toLowerCase()}</small>
            <h3>{f[2]}</h3>
            <p>{f[3]}</p>
          </div>
          <div className="vwrap">
            <div className="venn">
              <div className="vc l"></div><div className="vc r"></div>
              <span className="vt l"><small>Intent</small><b>93%</b>want to live sustainably</span>
              <span className="vt r"><small>Action</small><b>10%</b>are changing how they live</span>
            </div>
            <span className="vsrc">Kantar Sustainability Sector Index</span>
            <div className="fr" role="group" aria-label="What helps people choose">
              {FACTORS.map(([k, label]) => (
                <button key={k} type="button" aria-pressed={factor === k} onClick={() => setFactor(k)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </div></section>

      <Down to="say" label="Scroll to what we work on" />

      <div className="spacer"></div>
      <section className="say" id="say"><div className="w reveal">
        <h2>This is the gap we work on.</h2>
        <p>We give a better product a clear reason to be chosen, and a good claim the evidence to stand on.</p>
      </div></section>
      <div className="spacer"></div>

      <Down to="work" label="Scroll to the four practices" />

      <section className="band" id="work"><div className="w">
        <h2 className="reveal">Four practices, <span className="mute">and most work draws on more than one.</span></h2>
        <div className="prac reveal">
          {PRACTICES.map(([name, line]) => (
            page('offerings', undefined, <><h3>{name}</h3><p>{line}</p><span aria-hidden="true">&rarr;</span></>, { key: name })
          ))}
        </div>
      </div></section>

      <Down to="made" label="Scroll to our work" />

      <section className="band" id="made"><div className="w">
        <h2 className="reveal">Work you can look up.</h2>
        <div className="wk">
          {post(STUDY, 'lg reveal', <>
            <h3>Green Is the New Lie</h3>
            <p>We were curious about what happens to a green claim before it goes out. So we asked 150 marketers, and published what they told us.</p>
            <span className="go">Read what we found &rarr;</span>
          </>)}
          {page('sense', 'reveal', <>
            <h3>Sense</h3>
            <p>Sense reads your copy and marks the wording that tends to need stronger evidence, so you can back it up before you publish. It's free.</p>
            <p className="mark">&ldquo;Our <mark>100% natural</mark> bottle&rdquo;</p>
            <span className="go">Try Sense &rarr;</span>
          </>)}
          {page('esg-media-index', 'reveal', <>
            <h3>ESG Media Index</h3>
            <p>Built with The Good Net, the index scores each placement on sustainability before a campaign runs, so the scores can shape the plan.</p>
            <div className="score">0<i></i>100</div>
            <span className="go">See the index &rarr;</span>
          </>)}
          {page('prvaah', 'lg reveal', <>
            <h3>Prvaah</h3>
            <p>Entering a new market is easier with people at both ends. With Everloop in London, we take Indian businesses into the UK and EU, and British and European businesses into India. Compliance comes first.</p>
            <ul className="steps"><li>Compliance</li><li>Capability</li><li>Access</li><li>Pilots</li><li>Scale</li></ul>
            <span className="go">How Prvaah works &rarr;</span>
          </>)}
        </div>
      </div></section>

      <Down to="writing" label="Scroll to our writing" />

      <section className="band" id="writing"><div className="w">
        <div className="art reveal">
          <div><h2>From our writing.</h2>{page('thinking', 'more-l', <>All our writing &rarr;</>)}</div>
          <ul>
            {ARTICLES.map(([slug, title, date]) => (
              <li key={slug}>{post(slug, undefined, <>{title}<small>{date}</small></>)}</li>
            ))}
          </ul>
        </div>
      </div></section>

      <div className="w"><div className="who reveal">
        <div><h4>We work alongside</h4><p>{PARTNERS.map(([n, u]) => <a key={n} href={u} {...ext}>{n}</a>)}</p></div>
        <div><h4>In the press</h4><p>{PRESS.map(([n, u]) => <a key={n} href={u} {...ext}>{n}</a>)}</p></div>
      </div></div>

      <div className="spacer"></div>
      <Down to="talk" label="Scroll to how to get in touch" />

      <section className="close" id="talk">
        <div className="ring" aria-hidden="true"></div>
        <div className="w">
          <h2>Better options only win when people choose them.</h2>
          <div className="cta">
            {/* "Write to us", not the address: the sitewide footer line just below
                already says hello@hooop.in, and Arvind asked for it once (26 Dec). */}
            <a className="btn dark" href="mailto:hello@hooop.in">Write to us</a>
            <button type="button" className="btn soft-b" aria-haspopup="dialog" onClick={openManifesto}>Read our manifesto</button>
          </div>
          {/* Research and Privacy are in the sitewide footer just below, so they
              are not repeated here. */}
          <div className="foot"><span>&copy; 2025 HOOOP Collective</span><span>Delhi, Goa, London, Mumbai</span></div>
        </div>
      </section>

      <dialog className="mdlg" ref={manRef} aria-label="Our manifesto">
        <div className="mbar"><button type="button" className="btn soft-b" onClick={() => manRef.current?.close()}>Close</button></div>
        <div className="mplate">
          <div className="mring" aria-hidden="true"></div>
          <span className="mlbl">Our manifesto &middot; est. 2025</span>
          <p className="mline">Marketing has the power to change behaviour. For decades the people behind HOOOP have worked on that belief. <b>We would now like to point it at better choices.</b></p>
          <p className="mline">We work with businesses that push the world forward, and we help them outpace the market while they do it.</p>
          <p className="mline">A new generation of consumers has emerged that follows its conscience as it spends, and does not give up what it wants.</p>
          <p className="mlast">It is at this intersection that the greatest opportunities lie.<span>This is a time of conscious choices.</span></p>
        </div>
      </dialog>
    </div>
  );
}
