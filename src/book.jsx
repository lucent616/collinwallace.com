// /book page

const BOOK_FALLBACK = {
  status_pill: "Now available for pre-order · Harper Business · June 8, 2027",
  preorder_eyebrow: "Pre-order the book",
  buy: null,
  preorder_note: "",
  details: [],
  title: "Perishable Knowledge.",
  subtitle: "9 Laws for Becoming Irreplaceable",
  hero_blurb: "",
  waitlist_note: "You'll get chapter drafts, notes from the margins, and a heads up a month before publication.",
  argument_eyebrow: "The Argument",
  argument_heading: "",
  argument_paragraphs: [],
  toc_eyebrow: "Table of Contents",
  toc_caption: "Placeholder — final outline pending. Subject to change.",
  toc: [],
  endorsements_eyebrow: "Endorsements",
  endorsements_heading: "Early readers.",
  endorsements: [],
  author_note_eyebrow: "Why I'm Writing This",
  author_note_heading: "A short note from the author.",
  author_note_paragraphs: [],
  author_note_signature: "— Collin",
  waitlist_heading: "Be the first to read it.",
  waitlist_subheading: "Waitlist subscribers get early chapters and a month's notice before publication."
};


// Where-to-buy: three primary retailers, then an expandable panel with every
// other outlet grouped by format and a location-aware list of independents.
const { useState: useBuyState, useEffect: useBuyEffect } = React;

function haversineMi(a, b) {
  const R = 3958.8, toR = (d) => d * Math.PI / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat/2)**2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Approximate visitor location from IP (city-level, no permission prompt). Two
// free, keyless providers; whichever answers first wins. Cached per session.
async function approxLocation() {
  try { const c = sessionStorage.getItem("cw-loc"); if (c) return JSON.parse(c); } catch (e) {}
  const tryFetch = async (url, pick) => {
    const r = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(); const o = pick(j);
    if (!o || !isFinite(o.lat) || !isFinite(o.lng)) throw new Error("no coords");
    return o;
  };
  const sources = [
    () => tryFetch("https://get.geojs.io/v1/ip/geo.json", (j) => ({ lat: +j.latitude, lng: +j.longitude, label: [j.city, j.region].filter(Boolean).join(", "), country: j.country_code })),
    () => tryFetch("https://ipwho.is/", (j) => j.success === false ? null : ({ lat: +j.latitude, lng: +j.longitude, label: [j.city, j.region_code].filter(Boolean).join(", "), country: j.country_code })),
  ];
  let loc = null;
  try { loc = await Promise.any(sources.map((f) => f())); } catch (e) { return null; }
  try { sessionStorage.setItem("cw-loc", JSON.stringify(loc)); } catch (e) {}
  return loc;
}

async function zipToLocation(zip) {
  const r = await fetch("https://api.zippopotam.us/us/" + encodeURIComponent(zip));
  if (!r.ok) return null;
  const j = await r.json(); const pl = (j.places || [])[0]; if (!pl) return null;
  return { lat: +pl.latitude, lng: +pl.longitude, label: pl["place name"] + ", " + pl["state abbreviation"], country: "US", fromZip: true };
}

function BuyBox({ buy, title, eyebrow, note }) {
  const [open, setOpen] = useBuyState(false);
  const [loc, setLoc] = useBuyState(null);
  const [locState, setLocState] = useBuyState("idle"); // idle | loading | done | failed
  const [zip, setZip] = useBuyState("");
  const [showAll, setShowAll] = useBuyState(false);
  const indies = buy.indies || [];
  const NEAR = 3;

  useBuyEffect(() => {
    if (!open || locState !== "idle" || !indies.length) return;
    setLocState("loading");
    approxLocation().then((l) => { setLoc(l); setLocState(l ? "done" : "failed"); });
  }, [open]);

  const onZip = async (e) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip)) return;
    setLocState("loading");
    const l = await zipToLocation(zip);
    setLoc(l); setLocState(l ? "done" : "failed");
  };

  const sorted = loc ? indies.map((s) => ({ ...s, mi: haversineMi(loc, s) })).sort((a, b) => a.mi - b.mi) : indies;
  const near = sorted.slice(0, NEAR);
  const rest = sorted.slice(NEAR);

  return (
    <div className="preorder" style={{marginTop: 32}}>
      {eyebrow && <div className="eyebrow" style={{marginBottom: 12}}>{eyebrow}</div>}
      <div className="preorder-row">
        {(buy.primary || []).map((r, i) => r.badge === "amazon" ? (
          <a key={i} href={r.url} target="_blank" rel="noopener" className="amazon-badge" aria-label={"Pre-order " + (title || "the book") + " at Amazon"} onClick={() => track("outbound_retailer", {retailer:"Amazon", format:"hardcover", page:"book", placement:"hero"})}>
            <img src="assets/logos/available-at-amazon.svg" alt="Available at Amazon" />
          </a>
        ) : (
          <a key={i} href={r.url} target="_blank" rel="noopener" className="btn btn-ghost" onClick={() => track("outbound_retailer", {retailer:r.name, format:"hardcover", page:"book", placement:"hero"})}>{r.name}</a>
        ))}
        {((buy.groups || []).length > 0 || indies.length > 0) && (
          <button type="button" className={"btn btn-link buy-more" + (open ? " is-open" : "")} aria-expanded={open} onClick={() => { if (!open) track("buy_panel_open", {page:"book"}); setOpen(!open); }}>
            {buy.more_label || "More ways to buy"} <span className="buy-caret" aria-hidden="true">▾</span>
          </button>
        )}
      </div>
      {note && <div className="capture-note" style={{maxWidth: 520}}>{note}</div>}

      {open && (
        <div className="buy-panel">
          <div className="buy-groups">
            {(buy.groups || []).map((g, i) => (
              <div key={i} className="buy-group">
                <div className="buy-group-label">{g.label}</div>
                <ul>
                  {(g.items || []).map((it, j) => (
                    <li key={j}><a href={it.url} target="_blank" rel="noopener" onClick={() => track("outbound_retailer", {retailer:it.name, format:(g.label||"").toLowerCase(), page:"book", placement:"panel"})}>{it.name}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {indies.length > 0 && (
            <div className="buy-indies">
              <div className="buy-indies-head">
                <div>
                  <div className="buy-group-label">{buy.indies_label || "Independent bookstores"}</div>
                  {buy.indies_note && <p className="small" style={{marginTop: 6, maxWidth: 520}}>{buy.indies_note}</p>}
                </div>
                <form className="buy-zip" onSubmit={onZip}>
                  <label htmlFor="buy-zip-input" className="small">
                    {locState === "done" && loc ? ((near[0] && near[0].mi > 150) ? "Closest stores to " + loc.label + ":" : (loc.fromZip ? "Stores near " : "Looks like you're near ") + loc.label + ".") : locState === "loading" ? "Finding stores near you…" : "Enter a ZIP for stores near you."}
                  </label>
                  <div className="buy-zip-row">
                    <input id="buy-zip-input" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="ZIP" value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))} aria-label="ZIP code" />
                    <button type="submit" className="btn btn-ghost" disabled={!/^\d{5}$/.test(zip)}>Go</button>
                  </div>
                </form>
              </div>

              {near.length > 0 && (
                <ul className={"buy-indie-list " + (loc ? "buy-indie-near" : "")}>
                  {near.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noopener" onClick={() => track("outbound_retailer", {retailer:s.name, format:"indie", page:"book", placement:"near"})}>{s.name}</a>
                      <span className="buy-indie-meta">{s.city}{isFinite(s.mi) && s.mi < 3000 ? " · " + Math.round(s.mi) + " mi" : ""}</span>
                    </li>
                  ))}
                </ul>
              )}

              {showAll ? (
                <ul className="buy-indie-list">
                  {rest.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noopener" onClick={() => track("outbound_retailer", {retailer:s.name, format:"indie", page:"book", placement:"all"})}>{s.name}</a>
                      <span className="buy-indie-meta">{s.city}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <button type="button" className="btn-link buy-showall" onClick={() => setShowAll(true)}>
                  Show all {indies.length} stores <Arrow />
                </button>
              )}

              {buy.indie_finder_url && (
                <p className="small" style={{marginTop: 16}}>
                  Not near any of these? <a href={buy.indie_finder_url} target="_blank" rel="noopener">{buy.indie_finder_label || "Find an indie near you"}</a> — any independent bookstore can order it by ISBN.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BookPage({ go }) {
  const book = useCmsData("data/site/book.json", BOOK_FALLBACK);

  const heroRef = React.useRef(null);
  const [barVisible, setBarVisible] = useBuyState(false);
  useBuyEffect(() => {
    const onScroll = () => {
      const el = heroRef.current; if (!el) return;
      const past = el.getBoundingClientRect().bottom < 0;
      const band = document.getElementById("subscribe-footer");
      const nearEnd = band && band.getBoundingClientRect().top < window.innerHeight;
      setBarVisible(past && !nearEnd);
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const primary = (book.buy && book.buy.primary) || [];
  const amazon = primary.find((r) => r.badge === "amazon");
  const others = primary.filter((r) => r.badge !== "amazon");

  return (
    <div>
      <section className="section book-hero" ref={heroRef}>
        <div className="container">
          <div className="grid-hero book-hero-grid">
            <div style={{width:"100%", maxWidth: 300}}>
              <BookCover />
            </div>
            <div>
              <div className="pill" style={{marginBottom: 18}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:"var(--accent)"}}/> {book.status_pill}
              </div>
              <h1 className="h-xl brand-display"><em>{book.title}</em></h1>
              {book.subtitle && (
                <div className="eyebrow brand-subtitle" style={{marginTop: 18, letterSpacing:"0.12em"}}>{book.subtitle}</div>
              )}
              <p className="lede" style={{marginTop: 22, maxWidth: 540}}>
                <Md>{book.hero_blurb}</Md>
              </p>
              {book.buy && <BuyBox buy={book.buy} title={book.title} eyebrow={book.preorder_eyebrow} note={book.preorder_note} />}
              {(book.details || []).length > 0 && (
                <p className="book-meta">
                  {book.details.map((d, i) => <span key={i}>{d.value}</span>)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <hr className="rule" />

      {/* Argument */}
      <section className="section">
        <div className="container-read">
          <div className="eyebrow" style={{marginBottom: 16}}>{book.argument_eyebrow}</div>
          <h2 className="h-lg" style={{marginBottom: 28}}>{book.argument_heading}</h2>
          <div className="stack-md">
            {(book.argument_paragraphs || []).map((p, i) => (
              <p key={i} className="body" style={{fontSize: 17.5}}>
                <Md>{p}</Md>
              </p>
            ))}
          </div>
          {book.argument_note && (
            <p className="small argument-note"><Md>{book.argument_note}</Md></p>
          )}
        </div>
      </section>

      {/* Table of contents */}
      <section className="section" style={{background: "var(--bg-2)", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)"}}>
        <div className="container">
          <div className="grid-2" style={{gridTemplateColumns: "minmax(0,1fr) minmax(0,1.4fr)", alignItems:"start"}}>
            <div>
              <div className="eyebrow" style={{marginBottom: 16}}>{book.toc_eyebrow}</div>
              <p className="small">{book.toc_caption}</p>
            </div>
            <div>
              {(book.toc || []).map(({ number, title, part }, i) => (
                <React.Fragment key={i}>
                  {part && (
                    <div className="eyebrow" style={{
                      color:"var(--accent-ink)", padding: i === 0 ? "0 0 12px" : "36px 0 12px"
                    }}>{part}</div>
                  )}
                  <div style={{
                    display:"grid", gridTemplateColumns:"60px 1fr", gap: 20,
                    padding: "18px 0", borderTop: (i === 0 || part) ? "1px solid var(--rule)" : "none",
                    borderBottom: "1px solid var(--rule)"
                  }}>
                    <div className="mono brand-numeral" style={{color:"var(--accent-ink)", fontSize: 12, letterSpacing:"0.1em"}}>{number}</div>
                    <div className="h-md">{title}</div>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Endorsements — hidden until there are real ones */}
      {(book.endorsements || []).length > 0 && (
      <section className="section">
        <div className="container">
          <div className="eyebrow" style={{marginBottom: 16}}>{book.endorsements_eyebrow}</div>
          <h2 className="h-lg" style={{marginBottom: 36}}>{book.endorsements_heading}</h2>
          <div className="grid-3">
            {(book.endorsements || []).map((e, i) => (
              <div key={i} className="press-card">
                <div className="quote" style={{fontSize: 19}}>
                  {e.quote}
                </div>
                <div style={{marginTop: 18, display:"flex", gap: 10, alignItems:"center"}}>
                  <div style={{width: 28, height: 1, background:"var(--ink-4)"}} />
                  <div className="small">— {e.person}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Author note */}
      <section className="section" style={{background: "var(--bg-2)"}}>
        <div className="container-read">
          <div className="eyebrow" style={{marginBottom: 16}}>{book.author_note_eyebrow}</div>
          <h2 className="h-lg" style={{marginBottom: 24}}>{book.author_note_heading}</h2>
          <div className="stack-md">
            {(book.author_note_paragraphs || []).map((p, i) => (
              <p key={i} className="body" style={{fontSize: 17}}>
                <Md>{p}</Md>
              </p>
            ))}
            <p className="body" style={{fontSize: 17, fontStyle:"italic", color:"var(--ink-3)"}}>
              {book.author_note_signature}
            </p>
          </div>
        </div>
      </section>

      <section id="subscribe-footer" className="subscribe-hero">
        <div className="container" style={{position:"relative", zIndex:1}}>
          <div style={{maxWidth: 720}}>
            <h2>{book.waitlist_heading}</h2>
            <p>{book.waitlist_subheading}</p>
            <div style={{maxWidth: 520}}>
              <EmailCapture kind="waitlist" cta="Join the list" placeholder="Your email address" />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky pre-order bar once the hero has scrolled away */}
      {primary.length > 0 && (
        <div className={"buy-bar" + (barVisible ? " visible" : "")} aria-hidden={!barVisible}>
          <div className="container buy-bar-inner">
            <div className="buy-bar-title">
              <img src="assets/img/book-cover.webp" alt="" width="28" />
              <span><strong>Perishable Knowledge</strong><span className="hide-mobile"> · Hardcover &amp; Kindle · June 8, 2027</span></span>
            </div>
            <div className="buy-bar-actions">
              {amazon && <a href={amazon.url} target="_blank" rel="noopener" className="amazon-badge" onClick={() => track("outbound_retailer", {retailer:"Amazon", format:"hardcover", page:"book", placement:"sticky"})}><img src="assets/logos/available-at-amazon.svg" alt="Available at Amazon" /></a>}
              {others.map((r, i) => <a key={i} href={r.url} target="_blank" rel="noopener" className="btn btn-ghost hide-mobile" onClick={() => track("outbound_retailer", {retailer:r.name, format:"hardcover", page:"book", placement:"sticky"})}>{r.name}</a>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { BookPage });
