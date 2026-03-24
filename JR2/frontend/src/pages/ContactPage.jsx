import { useState } from "react";

const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER ||
  import.meta.env.VITE_CONTACT_WHATSAPP ||
  "919825575804";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredContact: "WhatsApp",
    interest: "General Inquiry",
    budget: "",
    message: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!WHATSAPP_NUMBER || WHATSAPP_NUMBER.includes("X")) {
      alert(
        "WhatsApp number is not configured. Set VITE_WHATSAPP_NUMBER in frontend .env (example: 919876543210)."
      );
      return;
    }

    const text = `Hi, I'm ${form.name}. I'm interested in ${form.interest}. My budget is ${form.budget}. Message: ${form.message}`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="page" style={{ paddingTop: '40px' }}>
      <header className="contact-header">
        <h1 className="script">Get in touch</h1>
        <p>Looking for a watch, quote or consultation? Fill the form — we'll reply on WhatsApp with details.</p>
      </header>

      <main className="contact-form-card">
        <form onSubmit={handleSubmit} className="contact-form-grid">
          <div className="form-group">
            <label className="form-label">Your Name <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">👤</span>
              <input 
                type="text" 
                className="contact-input" 
                placeholder="FullName"
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">✉️</span>
              <input 
                type="email" 
                className="contact-input" 
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">📞</span>
              <input 
                type="text" 
                className="contact-input" 
                placeholder="+91 XXXXX XXXXX"
                value={form.phone}
                onChange={(e) => setForm({...form, phone: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Contact <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">🕒</span>
              <select 
                className="contact-input"
                style={{ appearance: 'none' }}
                value={form.preferredContact}
                onChange={(e) => setForm({...form, preferredContact: e.target.value})}
              >
                <option>WhatsApp</option>
                <option>Phone Call</option>
                <option>Email</option>
              </select>
            </div>
          </div>

          <div className="form-group full">
            <label className="form-label">Product of interest <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">🛒</span>
              <select 
                className="contact-input"
                style={{ appearance: 'none' }}
                value={form.interest}
                onChange={(e) => setForm({...form, interest: e.target.value})}
              >
                <option>General Inquiry</option>
                <option>Rolex Submariner</option>
                <option>Omega Seamaster</option>
                <option>Patek Philippe Nautilus</option>
                <option>Audemars Piguet Royal Oak</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Estimated Budget <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <span className="input-icon">₹</span>
              <input 
                type="text" 
                className="contact-input" 
                placeholder="e.g. ₹ 1,50,000 - ₹ 3,00,000"
                value={form.budget}
                onChange={(e) => setForm({...form, budget: e.target.value})}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Short message <span style={{color:'red'}}>*</span></label>
            <div className="input-wrapper">
              <textarea 
                className="contact-textarea" 
                placeholder="Tell us what you are looking for..."
                value={form.message}
                onChange={(e) => setForm({...form, message: e.target.value})}
                required
              ></textarea>
            </div>
          </div>

          <div className="full" style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
            <button type="submit" className="btn-whatsapp">
              <span>🚀</span> Send via WhatsApp
            </button>
            <button type="button" className="btn-clear" onClick={() => setForm({
              name: "", email: "", phone: "", preferredContact: "WhatsApp", 
              interest: "General Inquiry", budget: "", message: ""
            })}>
              Clear
            </button>
          </div>
        </form>
      </main>

      <section className="showroom-banner" aria-label="Showroom information">
        <div className="showroom-info">
          <div className="showroom-icon">📍</div>
          <div className="showroom-text">
            <h3>Showroom Visits</h3>
            <p>Reach out on WhatsApp to schedule a visit.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
