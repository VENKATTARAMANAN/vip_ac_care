
import { useEffect, useState } from "react";
import "./App.css";
import { CONTACT_CONFIG } from "./contact.js";
import CallNow from "./assets/callNow.jsx";
import ImageSlider from "./assets/ImageSlider.jsx";
import useSettings, {
  toSafeHttpUrl,
  toTelHref,
  toWhatsAppNumber,
} from "./assets/UseSettings.js";
import Admin from "./assets/Admin.jsx";
import { signOut } from "firebase/auth";
import { auth } from "./assets/Firebase.js";

const services = [
  {
    icon: "🔧",
    title: "AC Repair & Troubleshooting",
    desc: "Expert diagnosis and repair of all AC problems with quality spare parts and warranty",
  },
  {
    icon: "💨",
    title: "AC Gas Filling & Leak Repair",
    desc: "Professional gas refilling with pressure testing and leak detection services",
  },
  {
    icon: "🏗️",
    title: "AC Installation & Uninstallation",
    desc: "Safe installation and removal of split and window AC units with proper piping",
  },
  {
    icon: "✨",
    title: "AC Deep Cleaning & Service",
    desc: "Complete cleaning of indoor and outdoor units for optimal cooling and efficiency",
  },
];

const processSteps = [
  {
    num: "1",
    title: "Call or Submit Form",
    desc: "Contact us via phone, WhatsApp, or submit the online booking form. Share details about your AC problem.",
  },
  {
    num: "2",
    title: "Technician Visits & Diagnoses",
    desc: "Our experienced technician arrives at your doorstep at the scheduled time and thoroughly inspects your AC.",
  },
  {
    num: "3",
    title: "Transparent Quote Provided",
    desc: "We provide a clear quotation with detailed breakdown of parts and labor costs before starting work.",
  },
  {
    num: "4",
    title: "Repair with Service Warranty",
    desc: "Upon your approval, we complete the repair using high-quality genuine parts and provide warranty on our service.",
  },
];

const whyUs = [
  {
    icon: "⚡",
    title: "Same-Day Service",
    desc: "Quick response with same-day AC repair available",
  },
  {
    icon: "👨‍🔧",
    title: "Certified AC Technicians",
    desc: "Trained professionals with 10+ years experience in AC service",
  },
  {
    icon: "💰",
    title: "Affordable Pricing",
    desc: "Competitive rates with no hidden charges and transparent billing",
  },
  {
    icon: "🛡️",
    title: "Service Warranty",
    desc: "All AC repairs backed by warranty for complete peace of mind",
  },
];

const problems = [
  {
    title: "AC Not Cooling or Low Cooling",
    desc: "Weak airflow, insufficient cooling, warm air blowing from AC",
  },
  {
    title: "Water Leakage from Indoor Unit",
    desc: "Excessive water dripping from AC, drainage problems",
  },
  {
    title: "Bad Smell or Unusual Noise",
    desc: "Foul odor, rattling, buzzing or grinding sounds from AC",
  },
  {
    title: "Outdoor Unit Not Running",
    desc: "Compressor not starting, fan motor issues, capacitor problems",
  },
  {
    title: "AC Not Turning On",
    desc: "Power issues, remote control problems, PCB circuit board faults",
  },
  {
    title: "Frequent Auto Shut-Off",
    desc: "AC keeps turning off automatically, temperature sensor issues",
  },
  {
    title: "Ice Formation on Coils",
    desc: "Freezing of evaporator coils, airflow blockage",
  },
  {
    title: "High Electricity Bill",
    desc: "Inefficient cooling, gas leakage, compressor wear and tear",
  },
];

// VIPACCARE Service Locations
const serviceLocations = [
  {
    name: "Salem",
    description: "AC Repair, Gas Filling, Installation & Deep Cleaning",
    areas:
      "Meyyanur, Fairlands, Hasthampatti, Swarnapuri, Five Roads, Ammapet, Suramangalam and nearby areas",
  },
  {
    name: "Namakkal",
    description: "AC Repair, Gas Filling, Installation & Deep Cleaning",
    areas: "Namakkal and nearby areas",
  },
  {
    name: "Dharmapuri",
    description: "AC Repair, Gas Filling, Installation & Deep Cleaning",
    areas: "Dharmapuri and nearby areas",
  },
  {
    name: "Attur",
    description: "AC Repair, Gas Filling, Installation & Deep Cleaning",
    areas: "Attur and nearby areas",
  },
  {
    name: "Erode",
    description: "AC Repair, Gas Filling, Installation & Deep Cleaning",
    areas: "Erode and nearby areas",
  },
];

// Brands we service
const brands = [
  { name: "Hitachi", logo: "./hitachi.png" },
  { name: "Haier", logo: "./haier.png" },
  { name: "General", logo: "./ogeneral.png" },
  { name: "Blue Star", logo: "./bluestar.png" },
  { name: "Whirlpool", logo: "./whirlpool.png" },
  { name: "Carrier", logo: "./carrier.png" },
  { name: "LG", logo: "./lg.png" },
];

const isAdminRoute = () =>
  window.location.pathname === "/admin" ||
  window.location.hash === "#admin";

function App() {
  const settings = useSettings();

  const activePhone = settings.phone || CONTACT_CONFIG.phoneDisplay;
  const telHref = toTelHref(activePhone);
  const whatsappNumber = toWhatsAppNumber(activePhone);
  const instagramHref = settings?.instagram;

  const slides = settings.images.length
    ? settings.images.map((src, i) => ({
        src,
        alt: `AC service ${i + 1}`,
      }))
    : [];

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    service: "AC Repair",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [showContactPopup, setShowContactPopup] = useState(false);
  const [showAdmin, setShowAdmin] = useState(isAdminRoute);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setShowAdmin(isAdminRoute());

    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onPopState);
    };
  }, []);

  // OPEN ADMIN PAGE
  const openAdmin = (e) => {
    e.preventDefault();

    setShowContactPopup(false);

    window.history.pushState({}, "", "/admin");

    setShowAdmin(true);

    window.scrollTo(0, 0);
  };

  // LOGOUT ADMIN AND RETURN TO WEBSITE
  const closeAdmin = async () => {
    try {
      // Sign out admin from Firebase
      await signOut(auth);

      // Change URL to homepage
      window.history.replaceState({}, "", "/");

      // Close admin panel
      setShowAdmin(false);

      // Scroll to top
      window.scrollTo(0, 0);

    } catch (error) {
      console.error("Admin logout failed:", error);

      alert("Logout failed. Please try again.");
    }
  };

  // Mobile: open phone dialer | Desktop: show contact popup
  const handleCall = (e) => {
    e.preventDefault();

    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(
      navigator.userAgent
    );

    if (isMobile && telHref) {
      window.location.href = telHref;
    } else {
      setShowContactPopup(true);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // WhatsApp-only booking
  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!whatsappNumber) {
      setFormError(
        "WhatsApp number is not configured yet. Please call us directly."
      );
      return;
    }

    const text = `Hi VIPAC CARE! I need AC Service.

Name: ${formData.name}
Phone: ${formData.phone}
Address: ${formData.address}
Service: ${formData.service}
Message: ${formData.message}`;

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );

    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="app">
      {/* Top Bar */}
      <div className="top-bar">
        <span>🕒 Available 7 Days a Week | 8 AM - 8 PM</span>

        <div className="top-bar-actions">
          <a
            href={instagramHref || "#"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit VIPAC CARE Instagram"
            onClick={(e) => {
              if (!instagramHref) {
                e.preventDefault();
                console.error("Instagram URL not available");
              }
            }}
          >
            <img
              src="/insta_vector.svg"
              alt="VIPAC CARE Instagram"
              className="insta-img"
            />
          </a>

          <div>+91{settings.phone}</div>

          <a href={telHref} className="top-call" onClick={handleCall}>
            📞 Call Now
          </a>

          {showAdmin ? (
            <button
              type="button"
              className="top-admin"
              onClick={closeAdmin}
            >
              ← Back to Site
            </button>
          ) : (
            <a href="/admin" className="top-admin" onClick={openAdmin}>
              Login
            </a>
          )}
        </div>
      </div>

      {showAdmin ? (
        <Admin />
      ) : (
        <>
          {/* Navbar */}
          <nav className="navbar">
            <div className="nav-container">
              <a
                href="#top"
                className="logo-link"
                onClick={() => setMenuOpen(false)}
              >
                <img
                  src="/logo without name.png"
                  alt="VIPAC CARE"
                  className="logo-img"
                />

                <span className="name-logo">VIP AC CARE</span>
              </a>

              <button
                type="button"
                className={`menu-toggle ${menuOpen ? "active" : ""}`}
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={
                  menuOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
                aria-expanded={menuOpen}
                aria-controls="main-navigation"
              >
                <span></span>
                <span></span>
                <span></span>
              </button>

              <div
                id="main-navigation"
                className={`nav-links ${menuOpen ? "open" : ""}`}
              >
                <a href="#services" onClick={() => setMenuOpen(false)}>
                  Services
                </a>

                <a href="#process" onClick={() => setMenuOpen(false)}>
                  Process
                </a>

                <a href="#why-us" onClick={() => setMenuOpen(false)}>
                  Why Us
                </a>

                <a href="#problems" onClick={() => setMenuOpen(false)}>
                  Problems We Fix
                </a>

                <a href="#service-areas" onClick={() => setMenuOpen(false)}>
                  Locations
                </a>

                <a
                  href="#booking"
                  className="nav-cta"
                  onClick={() => setMenuOpen(false)}
                >
                  Book Now
                </a>
              </div>
            </div>
          </nav>

          <ImageSlider images={slides} />

          {/* Hero Section */}
          <section className="hero">
            <div className="hero-content">
              <div className="hero-text">
                <h1>
                  AC Service in Salem, Namakkal, Dharmapuri, Attur & Erode
                </h1>

                <p>
                  Looking for reliable AC service in Salem and nearby cities?
                  VIPACCARE provides professional air conditioner repair,
                  servicing, gas filling, installation, uninstallation and deep
                  cleaning services for all major AC brands. Our experienced
                  technicians provide doorstep service for split AC and window
                  AC units.
                </p>

                <div className="hero-buttons">
                  <a href="#booking" className="btn btn-primary">
                    Book AC Service Now
                  </a>

                  <a
                    href={telHref}
                    className="btn btn-secondary"
                    onClick={handleCall}
                  >
                    📞 Call Now
                  </a>
                </div>

                <p className="disclaimer">
                  Note: VIPAC CARE is an independent third-party repair service.
                  We are not an authorized service center for any brand.
                </p>
              </div>

              <div className="hero-image">
                <img
                  src="/logo.png"
                  alt="VIPAC CARE AC Service"
                  className="hero-logo"
                />
              </div>
            </div>
          </section>

          {/* Services */}
          <section id="services" className="section services">
            <div className="container">
              <h2 className="section-title">Our AC Services</h2>

              <div className="services-grid">
                {services.map((s) => (
                  <div key={s.title} className="service-card">
                    <div className="service-icon">{s.icon}</div>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Brands We Service */}
          <section className="brands-section">
            <div className="container">
              <h2 className="section-title">
                We Service All Makes & Models
              </h2>
            </div>

            <div className="brands-marquee">
              <div className="brands-track">
                {brands.map((brand) => (
                  <div key={`a-${brand.name}`} className="brand-item">
                    {brand.logo ? (
                      <img src={brand.logo} alt={brand.name} />
                    ) : (
                      <span className="brand-placeholder">{brand.name}</span>
                    )}
                  </div>
                ))}

                {brands.map((brand) => (
                  <div key={`b-${brand.name}`} className="brand-item">
                    {brand.logo ? (
                      <img src={brand.logo} alt={brand.name} />
                    ) : (
                      <span className="brand-placeholder">{brand.name}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Process */}
          <section id="process" className="section process">
            <div className="container">
              <h2 className="section-title">Our AC Service Process</h2>

              <p className="section-subtitle">
                Simple, transparent and hassle-free service in 4 easy steps
              </p>

              <div className="process-grid">
                {processSteps.map((step) => (
                  <div key={step.num} className="process-card">
                    <div className="process-num">{step.num}</div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Banner */}
          <section className="cta-banner">
            <div className="container">
              <h2>Is Your AC Not Cooling Properly?</h2>

              <p>
                Get expert AC repair and service today. Call us now for doorstep
                service.
              </p>

              <a href={telHref} className="btn btn-light" onClick={handleCall}>
                📞 Call Now
              </a>
            </div>
          </section>

          {/* Why Us */}
          <section id="why-us" className="section why-us">
            <div className="container">
              <h2 className="section-title">
                Why Choose VIPAC CARE for AC Repair?
              </h2>

              <div className="why-grid">
                {whyUs.map((item) => (
                  <div key={item.title} className="why-card">
                    <div className="why-icon">{item.icon}</div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Booking Form */}
          <section id="booking" className="section booking">
            <div className="container">
              <h2 className="section-title">Book AC Service Now</h2>

              <p className="section-subtitle">
                Fill out the form and our AC technician will contact you
                shortly.
              </p>

              {submitted && (
                <div className="success-msg">
                  ✓ Thank you! Opening WhatsApp to send your AC service
                  request...
                </div>
              )}

              {formError && (
                <p role="alert" className="admin-error">
                  {formError}
                </p>
              )}

              <form className="booking-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Your Name *</label>

                    <input
                      id="name"
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number *</label>

                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="address">Address / Location *</label>

                  <input
                    id="address"
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Your full address and city"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="service">Service Required</label>

                  <select
                    id="service"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                  >
                    <option>AC Repair</option>
                    <option>AC Gas Filling</option>
                    <option>AC Installation</option>
                    <option>AC Uninstallation</option>
                    <option>Deep Cleaning / Service</option>
                    <option>General Maintenance</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="message">Describe the Problem</label>

                  <textarea
                    id="message"
                    name="message"
                    rows="3"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about the issue with your AC..."
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-full">
                  Book AC Service via WhatsApp 💬
                </button>
              </form>
            </div>
          </section>

          {/* Problems We Fix */}
          <section id="problems" className="section problems">
            <div className="container">
              <h2 className="section-title">
                Common AC Problems We Fix
              </h2>

              <p className="section-subtitle">
                Is your air conditioner facing any of these issues? We can help!
              </p>

              <div className="problems-grid">
                {problems.map((p) => (
                  <div key={p.title} className="problem-card">
                    <h4>{p.title}</h4>
                    <p>{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Service Areas */}
          <section id="service-areas" className="section service-areas">
            <div className="container">
              <h2 className="section-title">
                AC Service in Salem, Namakkal, Dharmapuri, Attur & Erode
              </h2>

              <p className="section-subtitle">
                VIPACCARE provides professional doorstep AC repair, gas filling,
                installation and maintenance services across selected locations
                in Tamil Nadu.
              </p>

              <div className="area-list">
                {serviceLocations.map((location) => (
                  <div key={location.name} className="area-card">
                    <div className="area-icon">📍</div>

                    <h3>AC Service in {location.name}</h3>

                    <p>{location.description}</p>

                    <span>{location.areas}</span>

                    <a href="#booking" className="area-link">
                      Book Service →
                    </a>
                  </div>
                ))}
              </div>

              <p className="area-description">
                Looking for reliable AC service near you? Contact VIPACCARE for
                air conditioner repair, gas refilling, installation,
                uninstallation, deep cleaning and maintenance services. Please
                contact us to confirm technician availability in your location.
              </p>

              <a href="#booking" className="btn btn-primary">
                Book AC Service Now
              </a>
            </div>
          </section>

          {/* Final CTA */}
          <section className="final-cta">
            <div className="container">
              <h2>Ready to Get Your AC Fixed?</h2>

              <p>
                Contact VIPACCARE for AC service in Salem, Namakkal, Dharmapuri,
                Attur and Erode.
              </p>

              <div className="hero-buttons">
                <a
                  href={telHref}
                  className="btn btn-primary"
                  onClick={handleCall}
                >
                  📞 Call Now
                </a>

                <a href="#booking" className="btn btn-secondary">
                  Book Online
                </a>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="footer">
            <div className="container footer-content">
              <div className="footer-brand">
                <img
                  src="/logo.png"
                  alt="VIPAC CARE"
                  className="footer-logo"
                />

                <p>Cooling Comfort, Expert Care</p>

                <p>
                  Professional AC repair and maintenance services across
                  selected cities in Tamil Nadu.
                </p>
              </div>

              <div className="footer-links">
                <h4>Quick Links</h4>

                <a href="#services">Services</a>
                <a href="#process">Process</a>
                <a href="#booking">Book Service</a>
                <a href="#service-areas">Service Locations</a>
              </div>

              <div className="footer-contact">
                <h4>Contact Us</h4>

                <p>📞 {activePhone}</p>

                {instagramHref && (
                  <p>
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="instagram-icon"
                      style={{
                        color: "inherit",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        textDecoration: "none",
                      }}
                    >
                      <img
                        className="insta-img"
                        src="/insta_vector.svg"
                        alt="Instagram"
                      />
                      Instagram
                    </a>
                  </p>
                )}

                <p>🕒 8 AM - 8 PM | 7 Days</p>

                <p>📍 Salem, Namakkal, Dharmapuri, Attur & Erode</p>
              </div>
            </div>

            <div className="footer-bottom">
              <p>
                © {new Date().getFullYear()} VIPAC CARE. All rights reserved.
              </p>

              <p className="disclaimer">
                Independent third-party AC repair service. Not an authorized
                service center for any brand.
              </p>
            </div>
          </footer>
        </>
      )}

      {/* Contact Popup */}
      {showContactPopup && (
        <CallNow
          phone={activePhone}
          instagram={instagramHref}
          onClose={() => setShowContactPopup(false)}
        />
      )}
    </div>
  );
}

export default App;
