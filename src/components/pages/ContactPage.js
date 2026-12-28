import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../utils/constants';
import PrimaryButton from '../common/PrimaryButton';
import { Phone, Mail, MapPin, Send, Building2, CheckCircle2, AlertCircle } from 'lucide-react';

const ContactInfoItem = ({ Icon, title, children }) => (
  <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-enmo-blue transition-colors">
    <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center bg-blue-50 text-enmo-blue border border-blue-100 rounded-xl">
      <Icon size={22} />
    </div>
    <div>
      <h3 className="text-base font-extrabold text-enmo-navy">{title}</h3>
      <div className="mt-1 text-sm text-slate-600 not-italic leading-relaxed">{children}</div>
    </div>
  </div>
);

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formState, setFormState] = useState({ submitting: false, error: null, success: null });

  const handleInputChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormState({ submitting: true, error: null, success: null });
    try {
      await axios.post(`${API_BASE_URL}/contact`, formData);
      setFormState({ submitting: false, error: null, success: 'Message sent successfully! Our secretariat will get back to you shortly.' });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setFormState({ submitting: false, error: err.response?.data?.message || 'Failed to send message. Please try again.', success: null });
    }
  };

  const departmentalContacts = [
    { title: 'President', email: 'empa.president@eth-math.org' },
    { title: 'Vice President', email: 'empa.vice@eth-math.org' },
    { title: 'Secretary', email: 'empa.secretary@eth-math.org' },
    { title: 'Social Media', email: 'social.media@eth-math.org' },
    { title: 'Resource & Partnership', email: 'resource.partnership@eth-math.org' },
    { title: 'Research & Publication', email: 'research.publication@eth-math.org' },
    { title: 'Olympiad & Conference', email: 'olympiad.conference@eth-math.org' },
    { title: 'Training & Fellowship', email: 'training.fellowship@eth-math.org' },
    { title: "Diasporas' Engagement", email: 'diaspora.members@eth-math.org' },
  ];

  return (
    <div className="bg-slate-50 font-sans min-h-screen">
      {/* Unified EMPA Navy Hero Banner */}
      <header className="relative bg-gradient-to-br from-[#061528] via-enmo-navy to-[#0F2F57] py-16 sm:py-20 px-4 text-white text-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="max-w-3xl mx-auto relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 bg-enmo-gold/20 border border-amber-300/30">
            <Mail className="w-3.5 h-3.5" /> EMPA Secretariat
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Get in Touch</h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Have a question about membership, conferences, JEMPA journals, or the National Mathematics Olympiad? We&rsquo;re here to help.
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-14 sm:py-20 px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Primary Contact Section: Form & Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Contact Form */}
          <div className="lg:col-span-7 bg-white p-7 sm:p-10 rounded-3xl shadow-sm border border-slate-200">
            <div className="mb-6 space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-enmo-gold-text">Direct Inquiry</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-enmo-navy">Send us a Message</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name *</span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Dr. Abebe Tadesse"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address *</span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="you@institution.edu.et"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Subject *</span>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  placeholder="How can we assist you?"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Message *</span>
                <textarea
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  placeholder="Write your message here…"
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:border-enmo-blue focus:ring-enmo-blue"
                />
              </label>

              {formState.error && (
                <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formState.error}</span>
                </div>
              )}
              {formState.success && (
                <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{formState.success}</span>
                </div>
              )}

              <PrimaryButton
                type="submit"
                disabled={formState.submitting}
                className="w-full min-h-[48px] flex justify-center items-center gap-2 font-bold"
              >
                {formState.submitting ? 'Sending…' : <><Send size={17} /> Send Message</>}
              </PrimaryButton>
            </form>
          </div>

          {/* Right Column: Main Contact Details & Map */}
          <div className="lg:col-span-5 space-y-4">
            <ContactInfoItem Icon={MapPin} title="Our Headquarters">
              <p>Department of Mathematics, CNCS, AAU<br />4killo King George VI St, Addis Ababa</p>
            </ContactInfoItem>
            <ContactInfoItem Icon={Mail} title="General Inquiries">
              <a href="mailto:info@eth-math.org" className="text-enmo-blue font-semibold hover:underline">
                info@eth-math.org
              </a>
            </ContactInfoItem>
            <ContactInfoItem Icon={Phone} title="Phone Number">
              <a href="tel:+251111239461" className="text-enmo-blue font-semibold hover:underline tabular-nums">
                +251-111 239 461
              </a>
            </ContactInfoItem>

            <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white">
              <iframe
                title="EMPA Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.381387680197!2d38.7587163!3d9.0305949!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b8f5f1b13445b%3A0x7d0e8f0aaeb10b0d!2sAddis%20Ababa%20University%2C%20Natural%20Science%20Campus!5e0!3m2!1sen!2set!4v1633540743154!5m2!1sen!2set"
                width="100%"
                height="280"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* Departmental Directory */}
        <section className="pt-14 border-t border-slate-200 space-y-10">
          <div className="max-w-2xl mx-auto text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-enmo-gold-text bg-enmo-gold-soft border border-enmo-gold/30">
              <Building2 size={13} className="text-enmo-gold" /> Specialized Desks
            </span>
            <h2 className="text-3xl font-extrabold text-enmo-navy">Departmental Directory</h2>
            <p className="text-sm sm:text-base text-slate-600">
              For specific inquiries, reach the relevant EMPA office directly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departmentalContacts.map((contact) => (
              <a
                key={contact.email}
                href={`mailto:${contact.email}`}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-enmo-blue hover:-translate-y-0.5 transition-all flex items-center gap-4 group"
              >
                <div className="flex-shrink-0 h-11 w-11 flex items-center justify-center bg-enmo-navy/5 text-enmo-navy group-hover:bg-enmo-navy group-hover:text-amber-300 rounded-xl transition-colors">
                  <Building2 size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-enmo-navy text-sm">{contact.title}</h3>
                  <p className="text-xs text-enmo-blue font-medium group-hover:underline break-all mt-0.5">
                    {contact.email}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ContactPage;