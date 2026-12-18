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
  const book = useCmsData("data/site/book.json", {});
  const buy = (book && book.buy) || {};
  const primary = buy.primary || [];
  const amazon = primary.find((r) => r.badge === "amazon") || { url: home.book_section_cta_url };
  const others = primary.filter((r) => r.badge !== "amazon");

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
    const layout = tweaks.heroLayout || "book";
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
    if (layout === "book") {
      const lines = home.headline_lines || [];
      const last = lines[lines.length - 1] || "";
      const rest = lines.slice(0, -1).join(" ");
      return (
        <div className="hero-book">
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
            <p className="lede" style={{marginTop: 28, maxWidth: 560}}>
              <Md>{home.lede}</Md>
            </p>
            <div style={{marginTop: 36, maxWidth: 520}}>
              <EmailCapture cta="Subscribe" placeholder="Your email address" />
              <div className="capture-note"><Md>{subscribeNote}</Md></div>
            </div>
          </div>
          <a href="#/book" className="hero-book-card" onClick={(e)=>{e.preventDefault(); track("cta_click", {label:"hero_cover", page:"home"}); go("book");}} aria-label="Perishable Knowledge — pre-order the book">
            <div className="hero-book-cover"><BookCover /></div>
            <div className="hero-book-caption">
              <span className="pill">{home.hero_book_pill || "Now available for pre-order"}</span>
              <span className="hero-book-meta">{home.hero_book_meta || "Harper Business · June 8, 2027"}</span>
            </div>
          </a>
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

      {/* Press strip: proof right under the ask */}
      <section className="section-xs" style={{borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)"}}>
        <div className="container">
          <div className="press-row">
            <div className="eyebrow">As seen in</div>
            <LogoStrip items={press} />
          </div>
        </div>
      </section>

      {/* The book */}
      <section id="book" className="section" style={{background: "var(--bg-2)"}}>
        <div className="container">
          <div className="grid-2">
            <Reveal>
              <a href="#/book" onClick={(e)=>{e.preventDefault(); track("cta_click", {label:"book_section_cover", page:"home"}); go("book");}} style={{display:"block", width:"100%", maxWidth: 320}} aria-label="About the book">
                <BookCover />
              </a>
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
              <div className="preorder-row" style={{marginTop: 28}}>
                {amazon.url && (
                  <a href={amazon.url} target="_blank" rel="noopener" className="amazon-badge" aria-label="Pre-order Perishable Knowledge at Amazon"
                     onClick={() => track("outbound_retailer", {retailer:"Amazon", format:"hardcover", page:"home"})}>
                    <img src="assets/logos/available-at-amazon.svg" alt="Available at Amazon" />
                  </a>
                )}
                {others.map((r, i) => (
                  <a key={i} href={r.url} target="_blank" rel="noopener" className="btn btn-ghost"
                     onClick={() => track("outbound_retailer", {retailer:r.name, format:"hardcover", page:"home"})}>{r.name}</a>
                ))}
                <a href="#/book" className="btn-link" onClick={(e)=>{e.preventDefault(); track("cta_click", {label:"all_retailers", page:"home"}); go("book");}}>All retailers &amp; the nine laws <Arrow /></a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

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
