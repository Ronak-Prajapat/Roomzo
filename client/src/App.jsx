import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

function apiUrl(path) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) return path;

  const normalizedPath = path.replace(/^\/api(?=\/|$)/, "");
  return `${API_BASE_URL}${normalizedPath.startsWith("/") ? normalizedPath : `/${normalizedPath}`}`;
}

const listings = [
  {
    id: 1,
    name: "The Greenhouse",
    city: "Ahmedabad",
    area: "Prahlad Nagar",
    rent: 9500,
    gender: "For women",
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85",
    description:
      "A bright, thoughtfully furnished home close to offices, cafés and everyday essentials.",
    facilities: ["Wi-Fi", "Meals", "Laundry", "Housekeeping"],
  },
  {
    id: 2,
    name: "Urban Nest PG",
    city: "Ahmedabad",
    area: "Navrangpura",
    rent: 8500,
    gender: "For men",
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=85",
    description:
      "A comfortable, well-connected stay with relaxed shared spaces and all the daily basics.",
    facilities: ["Wi-Fi", "Meals", "CCTV", "Power backup"],
  },
  {
    id: 3,
    name: "Pink City Living",
    city: "Jaipur",
    area: "Malviya Nagar",
    rent: 7800,
    gender: "For women",
    image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=85",
    description:
      "A calm, sunny place to settle in, with study-friendly rooms and shops just around the corner.",
    facilities: ["Wi-Fi", "Meals", "Study area", "Laundry"],
  },
  {
    id: 4,
    name: "Metro House",
    city: "Delhi",
    area: "Lajpat Nagar",
    rent: 11500,
    gender: "For everyone",
    image:
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=85",
    description:
      "A friendly city stay a short walk from the metro, local markets and popular food spots.",
    facilities: ["Wi-Fi", "Meals", "AC", "Daily cleaning"],
  },
  {
    id: 5,
    name: "The Banyan House",
    city: "Pune",
    area: "Koregaon Park",
    rent: 10500,
    gender: "For everyone",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    description:
      "A warm, leafy home base with airy common areas and easy access to work and weekend plans.",
    facilities: ["Wi-Fi", "Gym", "Meals", "Power backup"],
  },
  {
    id: 6,
    name: "Indiranagar House",
    city: "Bangalore",
    area: "Indiranagar",
    rent: 12500,
    gender: "For women",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
    description:
      "A modern, easygoing stay near metro links, neighbourhood cafés and the city's tech hubs.",
    facilities: ["Wi-Fi", "Meals", "Laundry", "CCTV"],
  },
];

const locations = [
  {
    name: "Ahmedabad",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Jaipur",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Delhi",
    image:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Pune",
    image:
      "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Bangalore",
    image:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=700&q=80",
  },
];

const benefits = [
  {
    number: "01",
    title: "Verified listings",
    copy: "Find stays checked for the details that matter, so you can search with confidence.",
  },
  {
    number: "02",
    title: "Easy search",
    copy: "A few simple filters help you spend less time searching and more time settling in.",
  },
  {
    number: "03",
    title: "Local discovery",
    copy: "Explore neighbourhoods and homes near your campus, office or next big opportunity.",
  },
  {
    number: "04",
    title: "Clear pricing",
    copy: "See monthly rent upfront and find an option that feels right for your budget.",
  },
];

function Brand({ light = false }) {
  return (
    <a className={`brand${light ? " brand-light" : ""}`} href="#home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" fill="none">
          <path
            d="M5 17.2 18 6l13 11.2v13.3H5V17.2Z"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 30.5V20h8v10.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="m25.4 10.1 3.1-2.7v6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>room<span className="brand-zo">zo</span></span>
    </a>
  );
}

function Header({ owner, onLogin, onAddPG, onLogout, onMyListings }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand />
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={`main-nav${menuOpen ? " nav-open" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#featured" onClick={closeMenu}>Explore PGs</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
          <div className="mobile-nav-actions">
            {owner ? (
              <>
                <span className="owner-greeting">Hi, {owner.name}</span>
                <button className="button button-outline" type="button" onClick={() => { closeMenu(); onMyListings(); }}>
                  My Listings
                </button>
                <button className="button button-outline" type="button" onClick={() => { closeMenu(); onLogout(); }}>
                  Logout
                </button>
              </>
            ) : (
              <button className="button button-outline" type="button" onClick={() => { closeMenu(); onLogin(); }}>
                Login
              </button>
            )}
            <button className="button button-primary" type="button" onClick={() => { closeMenu(); onAddPG(); }}>
              List Your Property
            </button>
          </div>
        </nav>
        <div className="desktop-nav-actions">
          {owner ? (
            <>
              <span className="owner-greeting">Hi, {owner.name}</span>
              <button className="login-link" type="button" onClick={onMyListings}>My Listings</button>
              <button className="login-link" type="button" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <button className="login-link" type="button" onClick={onLogin}>Login</button>
          )}
          <button className="button button-primary nav-cta" type="button" onClick={onAddPG}>
            List Your Property
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ locationInput, setLocationInput, onSearch }) {
  return (
    <section className="hero" id="home">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="eyebrow"><span /> A better way to find your stay</p>
          <h1>Find Your Perfect PG, <span>Feel at Home.</span></h1>
          <p className="hero-description">
            Your next chapter deserves the right address. Discover welcoming,
            verified PGs that fit your life, work and budget.
          </p>
          <form className="search-bar" onSubmit={onSearch}>
            <label className="search-input-wrap">
              <span className="pin-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </span>
              <span className="sr-only">Search by city or neighbourhood</span>
              <input
                type="search"
                placeholder="Where do you want to stay?"
                value={locationInput}
                onChange={(event) => setLocationInput(event.target.value)}
              />
            </label>
            <button className="button button-primary search-button" type="submit">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.8" />
                <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span>Search stays</span>
            </button>
          </form>
          <div className="hero-note">
            <span className="avatar-stack" aria-hidden="true">
              <span>R</span><span>A</span><span>M</span>
            </span>
            <span>Helping you feel at home, wherever you go.</span>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-image"
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90"
            alt="Warm, sunlit shared living room in a modern home"
          />
          <div className="hero-image-wash" />
          <div className="hero-tag">
            <span className="hero-tag-icon" aria-hidden="true">⌂</span>
            <span><strong>Your place, your pace.</strong><small>Find a space that feels like you.</small></span>
          </div>
          <div className="hero-float-card">
            <span className="float-icon" aria-hidden="true">✓</span>
            <span><strong>Thoughtfully selected</strong><small>Stays made for real life</small></span>
          </div>
        </div>
      </div>
      <div className="hero-bottom-line" />
    </section>
  );
}

function SectionHeading({ eyebrow, title, description, centered = false, id }) {
  return (
    <div className={`section-heading${centered ? " heading-centered" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

function LocationSection({ onSelect }) {
  return (
    <section className="section locations-section" aria-labelledby="locations-title">
      <div className="section-container">
        <SectionHeading
          id="locations-title"
          eyebrow="Find your neighbourhood"
          title={<>A city that feels like <span className="text-green">yours.</span></>}
          description="Start with the city you love. Your next home might be closer than you think."
        />
        <div className="locations-grid">
          {locations.map((location, index) => (
            <button
              className={`location-card location-card-${index + 1}`}
              key={location.name}
              type="button"
              onClick={() => onSelect(location.name)}
              aria-label={`Explore PGs in ${location.name}`}
            >
              <img src={location.image} alt="" loading="lazy" />
              <span className="location-overlay" />
              <span className="location-info">
                <span>{location.name}</span>
                <span className="location-arrow" aria-hidden="true">↗</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ListingCard({ listing, onViewDetails }) {
  const imageSource = listing.images?.[0]?.url ?? listing.image;

  return (
    <article className="listing-card">
      <div className="listing-image-wrap">
        {imageSource ? (
          <img src={apiUrl(imageSource)} alt={`${listing.name} shared accommodation`} loading="lazy" />
        ) : (
          <span className="listing-image-placeholder">Photo coming soon</span>
        )}
        <span className="verified-badge"><span aria-hidden="true">✓</span> Verified</span>
      </div>
      <div className="listing-content">
        <p className="listing-location">
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M14.4 7.5c0 3.8-5.4 8.3-5.4 8.3S3.6 11.3 3.6 7.5a5.4 5.4 0 1 1 10.8 0Z" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="9" cy="7.5" r="1.7" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {listing.area}, {listing.city}
        </p>
        <h3>{listing.name}</h3>
        <div className="listing-facilities">
          {listing.facilities.slice(0, 3).map((facility) => (
            <span key={facility}>{facility}</span>
          ))}
        </div>
        <div className="listing-bottom">
          <p className="rent"><strong>₹{listing.rent.toLocaleString("en-IN")}</strong><span> / month</span></p>
          <span className="gender-tag">{listing.gender}</span>
        </div>
        <button
          className="details-button"
          type="button"
          onClick={() => onViewDetails(listing)}
          aria-label={`View details for ${listing.name}`}
        >
          View details <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

function FeaturedSection({
  listingsToShow,
  search,
  successMessage,
  onClear,
  onViewDetails,
}) {
  return (
    <section className="section featured-section" id="featured" aria-labelledby="featured-title">
      <div className="section-container">
        <div className="featured-heading">
          <SectionHeading
            id="featured-title"
            eyebrow="A few good places"
            title={<>Stays worth <span className="text-green">coming home to.</span></>}
            description="Comfortable spaces, thoughtful amenities and room to make it your own."
          />
          {search && (
            <button className="clear-search" type="button" onClick={onClear}>
              Clear “{search}” <span aria-hidden="true">×</span>
            </button>
          )}
        </div>
        {successMessage && (
          <p className="listing-success-message" role="status">{successMessage}</p>
        )}
        {listingsToShow.length > 0 ? (
          <div className="listings-grid">
            {listingsToShow.map((listing) => (
              <ListingCard key={listing.id} listing={listing} onViewDetails={onViewDetails} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">⌕</span>
            <h3>No stays found just yet</h3>
            <p>Try a nearby city like Ahmedabad, Jaipur, Delhi, Pune or Bangalore.</p>
            <button className="button button-primary" type="button" onClick={onClear}>See all stays</button>
          </div>
        )}
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <>
      <section className="about-section" id="about">
        <div className="about-inner">
          <div className="about-intro">
            <p className="eyebrow eyebrow-light">The RoomZo difference</p>
            <h2>Moving to a new city is big. Finding a place shouldn’t be.</h2>
            <p>
              RoomZo makes it easier to find a PG that feels right. Less guesswork,
              more time to focus on what brought you here.
            </p>
            <a className="about-link" href="#featured">Find your next stay <span aria-hidden="true">↗</span></a>
          </div>
          <div className="benefits-grid">
            {benefits.map((benefit) => (
              <article className="benefit" key={benefit.number}>
                <span className="benefit-number">{benefit.number}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <p className="tagline-strip"><span>Har Sheher Mein Apna Ghar</span><span aria-hidden="true">✳</span> Har Sheher Mein Apna Ghar</p>
    </>
  );
}

function OwnerCallout({ onAddPG }) {
  return (
    <section className="owner-section" id="owner">
      <div className="owner-card">
        <div className="owner-copy">
          <p className="eyebrow">Good homes deserve good people</p>
          <h2>Have a Property?<br /><span>List It on RoomZo.</span></h2>
          <p>Meet people looking for a place to call home. Share your property with RoomZo.</p>
          <button className="button button-primary" type="button" onClick={onAddPG}>
            List Your Property <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="owner-art" aria-hidden="true">
          <div className="owner-sun" />
          <div className="owner-window"><span /><span /><span /><span /></div>
          <div className="owner-plant"><i /><i /><i /><b /></div>
          <div className="owner-sofa"><span /><span /></div>
          <div className="owner-floor" />
        </div>
      </div>
    </section>
  );
}

function Footer({ health }) {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand light />
          <p>Har Sheher Mein Apna Ghar.<br />Find a place to feel at home.</p>
          <a className="footer-email" href="mailto:hello@roomzo.in">hello@roomzo.in</a>
        </div>
        <div className="footer-links">
          <div>
            <h3>Discover</h3>
            <a href="#featured">Explore PGs</a>
            <a href="#locations">Popular cities</a>
            <a href="#about">Why RoomZo</a>
          </div>
          <div>
            <h3>Get in touch</h3>
            <a href="#owner">List your property</a>
            <a href="mailto:hello@roomzo.in">Contact us</a>
            <a href="#home">Back to top ↑</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} RoomZo. Made for your next chapter.</span>
        <span className={`api-status${health.status === "ok" ? " api-online" : ""}`}>
          <i /> {health.status === "ok" ? "All systems ready" : "Connecting to RoomZo"}
        </span>
      </div>
    </footer>
  );
}

function Dialog({ title, onClose, children, className = "" }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`details-dialog ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        <h2 className="sr-only" id="dialog-title">{title}</h2>
        {children}
      </section>
    </div>
  );
}

function ListingDetails({ listing, onClose }) {
  const close = () => onClose();
  const imageSource = listing.images?.[0]?.url ?? listing.image;

  return (
    <Dialog title={listing.name} onClose={close}>
      {imageSource ? (
        <img className="dialog-image" src={apiUrl(imageSource)} alt={`${listing.name} accommodation`} />
      ) : (
        <div className="dialog-image dialog-image-placeholder">Photo coming soon</div>
      )}
      <div className="dialog-content">
        <p className="listing-location">{listing.area}, {listing.city}</p>
        <h2>{listing.name}</h2>
        <p className="dialog-description">{listing.description}</p>
        <p className="dialog-rent">₹{listing.rent.toLocaleString("en-IN")} <span>/ month</span></p>
        <p className="dialog-label">Facilities</p>
        <div className="dialog-facilities">
          {listing.facilities.map((facility) => <span key={facility}>{facility}</span>)}
        </div>
        <p className="dialog-preference">{listing.gender}</p>
        <a className="button button-primary dialog-contact" href="mailto:hello@roomzo.in?subject=RoomZo%20PG%20enquiry">
          Ask about this stay <span aria-hidden="true">→</span>
        </a>
      </div>
    </Dialog>
  );
}

function AuthDialog({ onClose, onAuthenticated, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const password = formData.get("password");
    if (mode === "register" && password !== formData.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(apiUrl(`/auth/${mode === "register" ? "register" : "login"}`), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Authentication could not be completed.");
      }
      if (!result.owner) {
        throw new Error("The server returned an invalid account response.");
      }
      onAuthenticated(result.owner);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Authentication could not be completed.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      title={mode === "register" ? "Create your RoomZo owner account" : "Log in to RoomZo"}
      onClose={onClose}
      className="auth-dialog"
    >
      <div className="auth-content">
        <p className="eyebrow">RoomZo owner account</p>
        <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
        <p className="auth-description">
          {mode === "register"
            ? "Create an account to list and manage your PG properties."
            : "Log in to manage your property listings."}
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="add-pg-field">
              Name
              <input name="name" type="text" maxLength="100" autoComplete="name" required />
            </label>
          )}
          <label className="add-pg-field">
            Email
            <input name="email" type="email" maxLength="254" autoComplete="email" required />
          </label>
          <label className="add-pg-field">
            Password
            <input
              name="password"
              type="password"
              minLength={mode === "register" ? 8 : undefined}
              maxLength="72"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
            />
          </label>
          {mode === "register" && (
            <label className="add-pg-field">
              Confirm Password
              <input
                name="confirmPassword"
                type="password"
                minLength="8"
                maxLength="72"
                autoComplete="new-password"
                required
              />
            </label>
          )}
          {error && <p className="add-pg-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait…"
              : mode === "register"
                ? "Create account"
                : "Login"}
          </button>
        </form>
        <p className="auth-toggle">
          {mode === "register" ? "Already have an account?" : "New to RoomZo?"}
          <button
            type="button"
            onClick={() => {
              setMode((currentMode) => currentMode === "register" ? "login" : "register");
              setError("");
            }}
          >
            {mode === "register" ? "Log in" : "Create an owner account"}
          </button>
        </p>
      </div>
    </Dialog>
  );
}

const facilityOptions = [
  "Wi-Fi",
  "Food",
  "AC",
  "Parking",
  "Laundry",
  "Housekeeping",
  "CCTV",
  "Power backup",
];

function AddPGForm({ onClose, onSaved, initialListing = null }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = Boolean(initialListing);

  const handleFilesChange = (event) => {
    const files = Array.from(event.target.files ?? []);
    const invalidType = files.some(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );
    const oversizedFile = files.some((file) => file.size > 1024 * 1024);

    if (files.length > 3) {
      setError("Choose no more than 3 photos.");
    } else if (invalidType) {
      setError("Photos must be JPG, PNG, or WEBP images.");
    } else if (oversizedFile) {
      setError("Each photo must be 1 MB or smaller.");
    } else {
      setError("");
      setSelectedFiles(files);
      return;
    }

    event.target.value = "";
    setSelectedFiles([]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(
        apiUrl(isEditing ? `/listings/${initialListing.id}` : "/listings"),
        {
        method: isEditing ? "PATCH" : "POST",
        credentials: "include",
        body: new FormData(event.currentTarget),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not save this PG. Please try again.");
      }
      if (!result.listing) {
        throw new Error("The server returned an invalid listing response.");
      }

      onSaved(result.listing, result.warning);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not save this PG. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      title="Add a PG listing"
      onClose={onClose}
      className="add-pg-dialog"
    >
      <div className="add-pg-content">
        <div className="add-pg-heading">
          <p className="eyebrow">{isEditing ? "Manage your property" : "Share a place to call home"}</p>
          <h2>{isEditing ? "Edit Your PG" : "Add Your PG"}</h2>
          <p>
            {isEditing
              ? "Update your listing details and photos."
              : "Tell us about your property and add a few photos for future residents."}
          </p>
        </div>
        <form className="add-pg-form" onSubmit={handleSubmit}>
          <label className="add-pg-field">
            PG Name
            <input name="name" type="text" maxLength="120" defaultValue={initialListing?.name ?? ""} required />
          </label>
          <label className="add-pg-field">
            City
            <input name="city" type="text" maxLength="80" defaultValue={initialListing?.city ?? ""} required />
          </label>
          <label className="add-pg-field add-pg-field-full">
            Area / Full Address
            <input name="area" type="text" maxLength="100" defaultValue={initialListing?.area ?? ""} required />
          </label>
          <label className="add-pg-field">
            Monthly Rent (₹)
            <input name="rent" type="number" min="1" step="1" defaultValue={initialListing?.rent ?? ""} required />
          </label>
          <label className="add-pg-field">
            PG Type
            <select name="gender" defaultValue={initialListing?.gender ?? ""} required>
              <option value="" disabled>Select a PG type</option>
              <option value="For men">Boys</option>
              <option value="For women">Girls</option>
              <option value="For everyone">Co-living</option>
            </select>
          </label>
          <label className="add-pg-field add-pg-field-full">
            Description
            <textarea name="description" rows="3" maxLength="1000" defaultValue={initialListing?.description ?? ""} />
          </label>
          <fieldset className="add-pg-field add-pg-field-full add-pg-facilities">
            <legend>Facilities</legend>
            <input type="hidden" name="facilities" value="" />
            <div className="facility-options">
              {facilityOptions.map((facility) => (
                <label key={facility}>
                  <input
                    type="checkbox"
                    name="facilities"
                    value={facility}
                    defaultChecked={initialListing?.facilities?.includes(facility) ?? false}
                  />
                  <span>{facility}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {initialListing?.images?.length > 0 && (
            <div className="existing-pg-photos">
              <span>Current photos</span>
              <div className="existing-pg-photo-grid">
                {initialListing.images.map((image) => (
                  <img key={image.id} src={apiUrl(image.url)} alt={`${initialListing.name} current photo`} />
                ))}
              </div>
              <small>Current photos are kept unless you upload replacement photos.</small>
            </div>
          )}
          <label className="add-pg-field add-pg-field-full">
            Upload PG Photos
            <input
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              onChange={handleFilesChange}
            />
            <small>
              JPG, PNG or WEBP · Up to 3 photos · 1 MB max each
              {isEditing && initialListing.images?.length > 0
                ? " · Uploading replaces the current photos"
                : ""}
            </small>
            {selectedFiles.length > 0 && (
              <small className="selected-file-list">
                Selected: {selectedFiles.map((file) => file.name).join(", ")}
              </small>
            )}
          </label>
          {error && <p className="add-pg-error" role="alert">{error}</p>}
          <div className="add-pg-actions">
            <button className="button button-outline" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Submit PG"}
            </button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}

function MyListingsDialog({ onClose, onEdit, onDeleted }) {
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/my-listings"), { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load your listings.");
        }
        if (!Array.isArray(result.listings)) {
          throw new Error("The server returned an invalid listings response.");
        }
        if (active) setListings(result.listings);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load your listings.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (listing) => {
    const confirmed = window.confirm(
      `Delete "${listing.name}" and its stored photos? This cannot be undone.`,
    );
    if (!confirmed) return;

    setError("");
    setMessage("");
    try {
      const response = await fetch(apiUrl(`/listings/${listing.id}`), {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not delete this listing.");
      }

      setListings((currentListings) =>
        currentListings.filter((currentListing) => currentListing.id !== listing.id),
      );
      setMessage(`${listing.name} and its photos were deleted.`);
      onDeleted(listing);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Could not delete this listing.",
      );
    }
  };

  return (
    <Dialog
      title="My PG listings"
      onClose={onClose}
      className="my-listings-dialog"
    >
      <div className="my-listings-content">
        <div className="owner-dialog-heading">
          <p className="eyebrow">Owner dashboard</p>
          <h2>My Listings</h2>
          <p>Update your PG details, photos, and availability information.</p>
        </div>
        {error && <p className="add-pg-error" role="alert">{error}</p>}
        {message && <p className="owner-status-message" role="status">{message}</p>}
        {isLoading ? (
          <p className="owner-empty-state">Loading your listings…</p>
        ) : listings.length ? (
          <div className="owner-listings">
            {listings.map((listing) => (
              <article className="owner-listing-card" key={listing.id}>
                {listing.images?.[0]?.url ? (
                  <img
                    className="owner-listing-image"
                    src={apiUrl(listing.images[0].url)}
                    alt={`${listing.name} accommodation`}
                  />
                ) : (
                  <div className="owner-listing-image owner-listing-placeholder">Photo coming soon</div>
                )}
                <div className="owner-listing-info">
                  <p className="listing-location">{listing.area}, {listing.city}</p>
                  <h3>{listing.name}</h3>
                  <p className="owner-listing-meta">
                    ₹{listing.rent.toLocaleString("en-IN")} / month · {listing.gender}
                  </p>
                  <div className="owner-listing-actions">
                    <button className="button button-outline" type="button" onClick={() => onEdit(listing)}>
                      Edit
                    </button>
                    <button className="button button-danger" type="button" onClick={() => handleDelete(listing)}>
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="owner-empty-state">
            <h3>You have no listings yet</h3>
            <p>Your PG properties will appear here after you add them.</p>
          </div>
        )}
      </div>
    </Dialog>
  );
}

export default function App() {
  const [locationInput, setLocationInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedListing, setSelectedListing] = useState(null);
  const [owner, setOwner] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [addPGOpen, setAddPGOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [health, setHealth] = useState({ status: "loading" });
  const [databaseListings, setDatabaseListings] = useState(null);
  const [listingSuccessMessage, setListingSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/auth/me"), { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not restore your owner session.");
        }
        if (active) setOwner(result.owner ?? null);
      })
      .catch((error) => {
        console.error("Could not restore the RoomZo owner session.", error);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/health"))
      .then((response) => {
        if (!response.ok) throw new Error(`Health check failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch((error) => {
        if (active) setHealth({ status: "error", message: error.message });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch(apiUrl("/listings"))
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Could not load PG listings (${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.listings)) {
          throw new Error("The listings response has an invalid format.");
        }
        if (active) setDatabaseListings(data.listings);
      })
      .catch((error) => {
        console.error("Could not load RoomZo PG listings.", error);
        if (active) setDatabaseListings(null);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredListings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const sourceListings = databaseListings?.length ? databaseListings : listings;
    if (!query) return sourceListings;
    return sourceListings.filter((listing) =>
      `${listing.city} ${listing.area} ${listing.name}`.toLocaleLowerCase().includes(query),
    );
  }, [search, databaseListings]);

  const scrollToListings = () => {
    document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setSearch(locationInput.trim());
    scrollToListings();
  };

  const selectLocation = (city) => {
    setLocationInput(city);
    setSearch(city);
    scrollToListings();
  };

  const clearSearch = () => {
    setLocationInput("");
    setSearch("");
  };

  const handleAuthenticated = (authenticatedOwner) => {
    setOwner(authenticatedOwner);
    setAuthOpen(false);
    setAccountError("");
    setListingSuccessMessage(`Welcome, ${authenticatedOwner.name}.`);
  };

  const handleLogout = async () => {
    setAccountError("");
    try {
      const response = await fetch(apiUrl("/auth/logout"), {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not log out.");
      }
      setOwner(null);
      setDashboardOpen(false);
      setAddPGOpen(false);
      setEditingListing(null);
      setListingSuccessMessage("You have been logged out.");
    } catch (logoutError) {
      setAccountError(logoutError instanceof Error ? logoutError.message : "Could not log out.");
    }
  };

  const handlePGSaved = (savedListing, warning) => {
    setDatabaseListings((currentListings) => [
      savedListing,
      ...(currentListings ?? []).filter((listing) => listing.id !== savedListing.id),
    ]);
    setLocationInput("");
    setSearch("");
    setListingSuccessMessage(
      warning ||
        `${savedListing.name} was ${editingListing ? "updated" : "added"} successfully.`,
    );
    setEditingListing(null);
  };

  const handleListingDeleted = (deletedListing) => {
    setDatabaseListings((currentListings) =>
      currentListings?.filter((listing) => listing.id !== deletedListing.id) ?? currentListings,
    );
    setListingSuccessMessage(`${deletedListing.name} was deleted.`);
  };

  const openAddPG = () => {
    if (!owner) {
      setAuthMode("register");
      setAuthOpen(true);
      return;
    }
    setEditingListing(null);
    setAddPGOpen(true);
  };

  const openLogin = () => {
    setAuthMode("login");
    setAuthOpen(true);
  };

  return (
    <>
      <Header
        owner={owner}
        onLogin={openLogin}
        onAddPG={openAddPG}
        onLogout={handleLogout}
        onMyListings={() => setDashboardOpen(true)}
      />
      {accountError && <p className="account-notice" role="alert">{accountError}</p>}
      <main>
        <Hero locationInput={locationInput} setLocationInput={setLocationInput} onSearch={handleSearch} />
        <div id="locations">
          <LocationSection onSelect={selectLocation} />
        </div>
        <FeaturedSection
          listingsToShow={filteredListings}
          search={search}
          successMessage={listingSuccessMessage}
          onClear={clearSearch}
          onViewDetails={setSelectedListing}
        />
        <AboutSection />
        <OwnerCallout onAddPG={openAddPG} />
      </main>
      <Footer health={health} />
      {selectedListing && (
        <ListingDetails listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
      {authOpen && (
        <AuthDialog
          initialMode={authMode}
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
      {dashboardOpen && owner && (
        <MyListingsDialog
          onClose={() => setDashboardOpen(false)}
          onEdit={(listing) => {
            setDashboardOpen(false);
            setEditingListing(listing);
            setAddPGOpen(true);
          }}
          onDeleted={handleListingDeleted}
        />
      )}
      {addPGOpen && (
        <AddPGForm
          initialListing={editingListing}
          onClose={() => {
            setAddPGOpen(false);
            setEditingListing(null);
          }}
          onSaved={handlePGSaved}
        />
      )}
    </>
  );
}
