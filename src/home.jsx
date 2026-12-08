// Homepage
const HomeReveal = window.Reveal;
const { useState: useStateHome, useEffect: useEffectHome } = React;

const HOME_FALLBACK = {
  eyebrow: "Perishable Knowledge · Est. 2024",
  headline_lines: ["Writer. Investor.", "Entrepreneur.", "Lecturer at Stanford GSB."],
  lede: "I write about _Perishable Knowledge_ — the idea that the best founders exploit time-bound information advantages. I'm a venture capitalist and a lecturer at Stanford University, and my book by the same name is coming from Harper Business in June 2027.",
  subscribe_note: "New essay every week. Unsubscribe in one click.",
  subscribe_note_with_count: "31,400+ reads. New essay every week. Unsubscribe in one click.",
  essays_section_eyebrow: "The Newsletter",
  essays_section_title: "Recent essays.",
  essays_section_link: "Read all essays",
  book_section_eyebrow: "The Book — Now available for pre-order",
  book_section_blurb: "Ten years of teaching, investing, and writing, distilled into a single framework for anyone building in the AI era. Harper Business, June 8, 2027."
};

function HomePage({ go, tweaks }) {
  const home = useCmsData("data/site/home.json", HOME_FALLBACK);
  const venuesData = useCmsData("data/site/venues.json", { items: window.DATA.venues });
  const venues = venuesData.items || [];

  const [featured, setFeatured] = useStateHome(
    (window.DATA && window.DATA.essays ? window.DATA.essays : [])
      .slice(0, 3)
      .map(normalizeEssay)
  );
  useEffectHome(() => {
    let cancelled = false;
    fetch("data/essays.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (cancelled || !payload || !Array.isArray(payload.posts)) return;
        setFeatured(payload.posts.slice(0, 3).map(normalizeEssay));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const press = [
    {name: "The Atlantic", logo: "assets/logos/press-atlantic.svg", scale: 1.7},
    {name: "Business Insider", logo: "assets/logos/press-businessinsider.svg"},
    {name: "The New Yorker", logo: "assets/logos/press-newyorker.svg"},
    {name: "TechCrunch", logo: "assets/logos/press-techcrunch.svg", scale: 0.8},
    {name: "The Guardian", logo: "assets/logos/press-guardian.svg"},
    {name: "The Washington Post", logo: "assets/logos/press-washingtonpost.svg"}
  ];

  // Render headline lines: last line gets accent-italic styling.
  const renderHeadline = () => {
    const lines = home.headline_lines || [];
    if (!lines.length) return null;
    const last = lines[lines.length - 1];
    const rest = lines.slice(0, -1);
    return (
      <>
        {rest.map((l, i) => <React.Fragment key={i}>{l}<br/></React.Fragment>)}
        <span style={{color: "var(--accent-ink)", fontStyle: "italic"}}>{last}</span>
      </>
    );
  };
  const subscribeNote = tweaks.subscriberCount ? home.subscribe_note_with_count : home.subscribe_note;

  const renderHero = () => {
    const layout = tweaks.heroLayout || "split-right";
    const headline = (
      <>
        <div className="eyebrow reveal in" style={{marginBottom: 20}}>{home.eyebrow}</div>
        <h1 className="h-display">{renderHeadline()}</h1>
        <p className="lede" style={{marginTop: 28, maxWidth: 560}}>
          <Md>{home.lede}</Md>
        </p>
        <div style={{marginTop: 36, maxWidth: 520}}>
          <EmailCapture cta="Subscribe" placeholder="Your email address" />
          <div className="capture-note"><Md>{subscribeNote}</Md></div>
        </div>
      </>
    );

    if (layout === "stacked") {
      return (
        <div style={{textAlign: "center"}}>
          <div style={{width:"100%", maxWidth: 360, margin: "0 auto 40px"}}><Headshot src="portrait" label="" objectPosition="center 30%" /></div>
          {headline}
        </div>
      );
    }
    if (layout === "split-left") {
      return (
        <div className="grid-hero" style={{gridTemplateColumns: "minmax(0,0.85fr) minmax(0,1.15fr)"}}>
          <div style={{width:"100%", maxWidth: 400}}><Headshot src="portrait" label="" objectPosition="center 30%" /></div>
          <div>{headline}</div>
        </div>
      );
    }
    if (layout === "inline-portrait") {
      const lines = home.headline_lines || [];
      const last = lines[lines.length - 1] || "";
      const rest = lines.slice(0, -1).join(" ");
      return (
        <div>
          <div style={{display:"flex", alignItems:"center", gap: 20, marginBottom: 28}}>
            <div style={{width: 64, height: 64, borderRadius: "50%", overflow:"hidden", flex:"0 0 64px"}}>
              <img src={window.PHOTOS.portrait} alt="Collin Wallace" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center 22%"}}/>
            </div>
            <div className="eyebrow">{home.eyebrow}</div>
          </div>
          <h1 className="h-display">
            {rest}{rest && " "}
            <span style={{color: "var(--accent-ink)", fontStyle: "italic"}}>{last}</span>
          </h1>
          <p className="lede" style={{marginTop: 28, maxWidth: 640}}>
            <Md>{home.lede}</Md>
          </p>
          <div style={{marginTop: 36, maxWidth: 520}}>
            <EmailCapture cta="Subscribe" placeholder="Your email address" />
            <div className="capture-note"><Md>{subscribeNote}</Md></div>
          </div>
        </div>
      );
    }
    // default: split-right
    return (
        <div className="grid-hero">
        <div>{headline}</div>
        <div style={{width:"100%", maxWidth: 460, marginLeft: "auto"}}><Headshot src="portrait" label="" objectPosition="center 30%" /></div>
      </div>
    );
  };

  return (
    <div>
      {/* Hero */}
      <section className="section" style={{paddingTop: "calc(72px * var(--rhythm))"}}>
        <div className="container">
          {renderHero()}
        </div>
      </section>

      <hr className="rule" />

      {/* Featured essays */}
      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow={home.essays_section_eyebrow}
            title={home.essays_section_title}
            link={<a href="#/writing" className="btn-link" onClick={(e)=>{e.preventDefault();go("writing");}}>{home.essays_section_link} <Arrow /></a>}
          />
          <div>
            {featured.map((e, i) => (
              <Reveal key={e.url || i} delay={i * 80}>
                <EssayCard essay={e} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Book tease */}
      <section className="section" style={{background: "var(--bg-2)"}}>
        <div className="container">
          <div className="grid-2">
            <Reveal>
              <div style={{width:"100%", maxWidth: 320}}>
                <BookCover />
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="eyebrow" style={{marginBottom: 18}}>{home.book_section_eyebrow}</div>
              <h2 className="h-xl brand-display"><em>Perishable Knowledge.</em><span className="brand-sub">9 Laws for Becoming Irreplaceable.</span></h2>
              <p className="lede" style={{marginTop: 24, maxWidth: 500}}>
                Everyone is asking the same question: how do I stay valuable in a world that knows everything? The answer is older than AI.
              </p>
              <p className="body" style={{marginTop: 14, maxWidth: 500}}>
                {home.book_section_blurb}
              </p>
              <div style={{marginTop: 28, display:"flex", gap: 12, flexWrap:"wrap", alignItems:"center"}}>
                {home.book_section_cta_url && (/amazon\./i.test(home.book_section_cta_url) ? (
                  <a href={home.book_section_cta_url} target="_blank" rel="noopener" className="amazon-badge" aria-label="Pre-order Perishable Knowledge at Amazon">
                    <img src="assets/logos/available-at-amazon.svg" alt="Available at Amazon" />
                  </a>
                ) : (
                  <a href={home.book_section_cta_url} target="_blank" rel="noopener" className="btn btn-accent">
                    {home.book_section_cta_label || "Pre-order now"} <Arrow />
                  </a>
                ))}
                <a href="#/book" className="btn btn-ghost" onClick={(e)=>{e.preventDefault();go("book");}}>About the book</a>
              </div>
              <div style={{marginTop: 22, maxWidth: 440}}>
                <EmailCapture kind="waitlist" cta="Join the list" placeholder="Your email address" />
                <div className="capture-note">Early chapters and launch news. No more than one update per month.</div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Speaking */}
      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow="Speaking"
            title="Where I've spoken."
            link={<a href="#/speaking" className="btn-link" onClick={(e)=>{e.preventDefault();go("speaking");}}>Invite me to speak <Arrow /></a>}
          />
          <Reveal>
            <LogoStrip items={venues} />
          </Reveal>
          <div style={{marginTop: 72, maxWidth: 820}}>
            <Reveal>
              <div className="quote">
                Collin brought our founders a framework they are still using a year later.
              </div>
              <div style={{marginTop: 16, display:"flex", gap: 12, alignItems:"center"}}>
                <div style={{width: 32, height: 1, background: "var(--ink-4)"}} />
                <div className="small"><strong style={{color:"var(--ink-2)"}}>Ashley Mayer</strong> · Head of Programs, Techstars</div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Press */}
      <section className="section-sm" style={{background: "var(--bg-2)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)"}}>
        <div className="container">
          <div className="eyebrow" style={{marginBottom: 28, textAlign:"center"}}>As seen in</div>
          <LogoStrip items={press} />
        </div>
      </section>

      {/* About teaser */}
      <section className="section">
        <div className="container">
          <div className="grid-2">
            <Reveal>
              <div style={{width:"100%", maxWidth: 460}}>
                <Headshot src="teaching" label="" objectPosition="center 25%" />
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="eyebrow" style={{marginBottom: 18}}>About</div>
              <h2 className="h-xl">A short version of a longer story.</h2>
              <p className="body" style={{marginTop: 24, maxWidth: 520, fontSize: 17}}>
                I started a company, sold it to Grubhub, ran Techstars Silicon Valley, then spent years investing startups at Lobby Capital while teaching entrepreneurship and innovation at Stanford University. Somewhere in there I started writing on Sundays, and it quietly became the most important thing I do.
              </p>
              <div style={{marginTop: 32}}>
                <a href="#/about" className="btn btn-ghost" onClick={(e)=>{e.preventDefault();go("about");}}>
                  Read the full story <Arrow />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Big subscribe */}
      <section id="subscribe-footer" className="subscribe-hero">
        <div className="container" style={{position:"relative", zIndex:1}}>
          <div style={{maxWidth: 760}}>
            <div className="eyebrow" style={{color:"color-mix(in oklab, var(--paper) 60%, transparent)", marginBottom: 20}}>PERISHABLE KNOWLEDGE</div>
            <h2>One essay, every week.</h2>
            <p>
              Short, specific, and always about something that will be out of date soon. {tweaks.subscriberCount && "31,400+ reads and counting from operators, investors, founders, and students."}
            </p>
            <div style={{maxWidth: 520}}>
              <EmailCapture cta="Subscribe" placeholder="Your email address" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

Object.assign(window, { HomePage });
