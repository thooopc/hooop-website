// /coming-to-india: for a business outside India that is thinking of coming in.
// Marketing-led, on Arvind's direction (28 Dec 2026): understand the market,
// build the growth blueprint, then help the brand grow. No legal, customs or
// claim-checking material on this page. Tone is an open invitation, not a push.
//
// It borrows the homepage's look: home-v2.css (everything under .hp2) plus the
// few extras in coming-to-india.css (under .hp2.ci).
import React, { useEffect, useRef } from 'react';
import { Down } from './HomeV2.jsx';
import './home-v2.css';
import './coming-to-india.css';

const KNOW = [
  ['What people aspire to', 'The life they are working towards, and where your brand fits in it.'],
  ['What they love', 'Why some brands become favourites and others are tried once.'],
  ['What makes them buy', 'Price, trust, habit, family and the moment of choosing.']
];

// Brands worked on during people's careers, not HOOOP clients. The note under
// the list says so and has to stay with it.
const CATEGORIES = [
  ['Food and drink', 'Coca-Cola, McCain, ITC'],
  ['Health and personal care', 'GSK, Haleon, Otrivin'],
  ['Home, appliances and building', 'Dyson, Whirlpool, Kohler, Greenlam, Ghadi'],
  ['Technology', 'Fitbit, Logitech, HCL, Facebook'],
  ['Cars, bikes and tyres', 'Ford, Maruti Suzuki, Royal Enfield, Hero Electric, Apollo Tyres, Vredestein'],
  ['Travel', 'IndiGo, Air France-KLM'],
  ['Packaging', 'Tetra Pak'],
  ['Money and media', 'American Express, The Times of India'],
  ['Government, farming and health', 'Ministry of Health and Family Welfare, PM Fasal Bima Yojana, Public Health Foundation of India'],
  ['Defence and manufacturing', 'MKU']
];

const ANSWERS = [
  ['Who will buy it?', 'Which shoppers, in which cities, and what they use today.'],
  ['What should it cost?', "A price that still works after duty, freight and the retailer's share."],
  ['What will you spend?', 'A first-year marketing budget, and what to leave out of it.'],
  ['What will you say?', 'What carries over from home and what should change for shoppers here.'],
  ['Who will you work with?', 'Retail and marketplace partners, media, creators and agencies.']
];

const GROW = [
  ['Brand and positioning', 'What you stand for here, and how it differs from home.'],
  ['Creative and content', 'Ideas, words and pictures made for Indian shoppers.'],
  ['Media and digital', 'Where to show up, what to spend and how to measure it.'],
  ['PR and communications', 'Who needs to hear about you, and from whom.'],
  ['Your team and system', 'The people, tools and habits you keep after we step back.']
];

const PEOPLE = [
  ['Arvind Nair', '/Arvind.jpg', 'Strategy and growth, 20+ years. Formerly VP, Growth and Sustainability, Mirum India.'],
  ['Radhika Sharda', '/radhika.jpg', 'PR and communications, 20+ years. Formerly Senior Director, Burson.'],
  ['Shujoy Dutta', '/shujoy.jpg', 'Brand strategy, 25+ years. Formerly SVP and Executive Planning Director, Wunderman Thompson India.'],
  ['Rachana Lokhande', '/Rachna.jpg', 'Media, 25+ years. Formerly Co-CEO, Kinetic Worldwide.'],
  ['Paromita Mukhopadhyay', '/Paromita.jpg', 'Policy and research, 20+ years.'],
  ['Maya de Souza', '/MayaF.png', 'Circular economy policy, 25+ years. Formerly Circular Economy Director, Business in the Community.']
];

const WAYS = [
  ['A team built for your project.', 'We put the right people on it and bring in partners where your category needs them.'],
  ['We say who pays us.', 'Our fee comes from you. If we would earn anything from something we recommend, we tell you before you decide.'],
  ['Partners, not an agency.', 'We work beside your team, with scope and fee written down before we start, and leave you able to run it.']
];

// One list for the page and for the structured data, so they cannot disagree.
const FAQ = [
  ['How will you find out what our shoppers want?', 'We interview shoppers and bring you the actual work from the field. Your blueprint is built on what they tell us.'],
  ['Do we need to change our brand for India?', 'Often something: price, pack size, message or channel. We work out what should stay and what should change before you spend.'],
  ['What will it cost to launch?', 'It depends on your category, price, cities and route to the shopper. We have found no reliable single figure for a foreign brand, so we build your first-year budget with you.'],
  ['Do you plan the launch or run it?', 'Both. We build the plan, then help you launch and set up a marketing team and system your company owns.'],
  ['Can you work with our team or agency at home?', 'Yes. We work beside your team as partners and leave you able to run it.'],
  ['We are not a consumer brand. Can you help?', 'Yes. Our partners have marketed to consumers and to businesses.']
];

const FAQ_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a }
  }))
};

const MAIL = 'mailto:hello@hooop.in?subject=Coming%20to%20India';

export default function ComingToIndia({ AppLink, go, pathFor }) {
  const rootRef = useRef(null);

  // Same fade-in as the homepage: .js is added only in the browser, so the
  // prerendered HTML has every section visible.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const els = [...root.querySelectorAll('.reveal')];
    const vh = window.innerHeight;
    els.forEach((el) => { if (el.getBoundingClientRect().top < vh) el.classList.add('in'); });
    root.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.05 });
    els.forEach((el) => { if (!el.classList.contains('in')) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const page = (id, className, children) => (
    <AppLink href={pathFor(id)} onNavigate={() => go(id)} className={className}>{children}</AppLink>
  );

  return (
    <div className="hp2 ci -mx-4 sm:-mx-6 lg:-mx-20" ref={rootRef}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSONLD) }} />

      <section className="hero"><div className="w hg">
        <div>
          <h1>Thinking of coming to India? <em>Let&rsquo;s talk.</em></h1>
          <p className="lede">Your standards are already high. What you need is to understand India: what people aspire to, what they love and what makes them buy. We build the blueprint for how your brand can grow here, led by marketing.</p>
          <div className="cta">
            <a className="btn dark" href={MAIL}>Write to us</a>
            <a className="btn soft-b" href="#understand">See what we do</a>
          </div>
        </div>
        <div className="rings" aria-hidden="true">
          <i className="a"></i><i className="b"></i>
          <span className="l">Your<br />market</span>
          <span className="r">India</span>
          <img src="/hooop-mark-trim.png" alt="" width="154" height="234" />
        </div>
      </div></section>

      <Down to="understand" label="Scroll to understanding India" />

      <section className="band" id="understand"><div className="w reveal">
        <h2>First, understand India.</h2>
        <ul className="know">
          {KNOW.map(([t, line]) => <li key={t}><h3>{t}</h3><p>{line}</p></li>)}
        </ul>
        <p className="para">India is many markets. The answers change by city, age and income, so we look for yours.</p>
        <div className="panel">
          <p className="big">We go out and ask.</p>
          <p className="small">We interview shoppers and bring you the actual work from the field, so your decisions rest on real people.</p>
        </div>
      </div></section>

      <Down to="experience" label="Scroll to our experience" />

      <section className="band" id="experience"><div className="w reveal">
        <h2>We&rsquo;ve been building brands in India <span className="mute">for a long time.</span></h2>
        <p className="years"><b>100+</b><span>years of experience between us, most of it in India</span></p>
        <dl className="cats">
          {CATEGORIES.map(([t, brands]) => <div key={t}><dt>{t}</dt><dd>{brands}</dd></div>)}
        </dl>
        <p className="note">Brands our partners have worked on during their careers, including at Mirum, Burson, Wunderman Thompson and Kinetic. This is not a list of HOOOP clients.</p>
        <div className="panel">
          <p className="big">We&rsquo;ve helped bring brands into India before.</p>
          <p className="small">Our founding partner worked on the India launches of Fitbit and of Vredestein, the Dutch tyre maker. The team has also worked here for UK and European names including Dyson, GSK, Haleon, Tetra Pak and Air France-KLM.</p>
        </div>
      </div></section>

      <Down to="answers" label="Scroll to your growth blueprint" />

      <section className="band" id="answers"><div className="w reveal">
        <h2>Before you launch, <span className="mute">five answers.</span></h2>
        <p className="para">Together they make your India growth blueprint.</p>
        <ol className="list">
          {ANSWERS.map(([t, line]) => <li key={t}><h3>{t}</h3><p>{line}</p></li>)}
        </ol>
        <p className="verdict">If the numbers say wait, <span>we&rsquo;ll say so.</span></p>
        <p className="para">If they say go, we help you launch, then build a marketing team and system that your company owns.</p>
      </div></section>

      <Down to="grow" label="Scroll to how we help you grow" />

      <section className="band" id="grow"><div className="w reveal">
        <h2>Then we help you grow.</h2>
        <ul className="list">
          {GROW.map(([t, line]) => <li key={t}><h3>{t}</h3><p>{line}</p></li>)}
        </ul>
      </div></section>

      <Down to="partners" label="Scroll to our UK partners" />

      <section className="band" id="partners"><div className="w reveal">
        <h2>On the ground in India. <span className="mute">Partners in the UK.</span></h2>
        <ul className="uk">
          <li>
            <h3>Everloop</h3>
            <p>A UK sustainability consultancy working on climate, nature and circularity. Together we run {page('prvaah', 'inl', 'Prvaah')}, a market entry programme.</p>
            <a className="more-l" href="https://www.everloop.agency/" target="_blank" rel="noopener noreferrer">everloop.agency</a>
          </li>
          <li>
            <h3>The GoodNet</h3>
            <p>A UK company whose media marketplace places digital ads on sites scored for environmental, social and governance standards. We sell it in India as their partner.</p>
          </li>
        </ul>
      </div></section>

      <Down to="people" label="Scroll to the people" />

      <section className="band" id="people"><div className="w reveal">
        <h2>People you&rsquo;ll work with.</h2>
        <ul className="people">
          {PEOPLE.map(([name, img, line]) => (
            <li key={name}>
              <img src={img} alt={name} width="84" height="84" loading="lazy" />
              <div><h3>{name}</h3><p>{line}</p></div>
            </li>
          ))}
        </ul>
        {page('collective', 'more-l', <>Meet the collective &rarr;</>)}
      </div></section>

      <Down to="ways" label="Scroll to how we work" />

      <section className="ways" id="ways"><div className="w">
        <h2>How we work, <span>so you know before you start.</span></h2>
        <ul>
          {WAYS.map(([t, line]) => <li key={t}><h3>{t}</h3><p>{line}</p></li>)}
        </ul>
      </div></section>

      <section className="band" id="questions"><div className="w reveal">
        <h2>Questions you may be asking.</h2>
        <div className="faq">
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <Down to="talk" label="Scroll to how to get in touch" />

      {/* The sitewide footer below gives the address, and App.jsx drops its
          "good conversation" sentence on this page so it is said once. */}
      <section className="close" id="talk">
        <div className="ring" aria-hidden="true"></div>
        <div className="w">
          <h2>We are always open to a good conversation.</h2>
          <p className="para">Reach out to us.</p>
          <div className="cta"><a className="btn dark" href={MAIL}>Write to us</a></div>
        </div>
      </section>
    </div>
  );
}
