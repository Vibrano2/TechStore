import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send, CheckCircle2, ArrowLeft, MessageSquare } from 'lucide-react';
import { useSEO } from '../utils/useSEO';
import { API_BASE, apiFetch } from '../services/apiConfig';
import { useShop } from '../context/ShopContext';

export const Contact: React.FC = () => {
  const { t } = useShop();
  useSEO({
    title: t('contactSeoTitle'),
    description: t('contactSeoDesc'),
    canonical: '/contact'
  });

  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const res = await apiFetch(`${API_BASE}/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSubmitted(true);
      } else {
        setSubmitError(data?.error || t('contactSendError'));
      }
    } catch {
      setSubmitError(t('contactServerDown'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-custom py-10 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-electric-500 transition-colors">
          <ArrowLeft size={14} /> {t('backToHome')}
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-10 shadow-xs space-y-8">
        <div className="border-b border-neutral-100 pb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-electric-600 bg-electric-50 px-2.5 py-1 rounded-md">
            {t('customerService')}
          </span>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-3 tracking-tight">{t('contactTitle')}</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {t('contactIntro')}
          </p>
        </div>

        {/* Contact Channels Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/80">
            <Mail size={20} className="text-electric-500 mb-2" />
            <h2 className="font-bold text-sm text-navy-900">{t('contactEmailService')}</h2>
            <p className="text-xs text-navy-900 font-semibold mt-1">info@technikwelt.shop</p>
            <span className="text-[11px] text-neutral-500 mt-0.5 block"></span>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-neutral-50/70 p-6 sm:p-8 rounded-2xl border border-neutral-200">
          <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
            <MessageSquare size={18} className="text-electric-500" /> {t('contactSendMessage')}
          </h2>

          {submitted ? (
            <div className="bg-white p-6 rounded-xl border border-green-200 text-center space-y-2">
              <CheckCircle2 size={36} className="text-status-success mx-auto" />
              <h3 className="font-bold text-navy-900">{t('contactThanksTitle')}</h3>
              <p className="text-xs text-neutral-600">
                {t('contactThanksBody').replace('{email}', formData.email)}
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', email: '', subject: '', message: '' });
                }}
                className="mt-3 text-xs text-electric-600 font-semibold hover:underline"
              >
                {t('contactSendAnother')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && <p className="text-xs text-status-error font-medium">{submitError}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-navy-900 mb-1">
                    {t('contactYourName')} <span className="text-status-error">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('contactNamePlaceholder')}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-electric-500"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-navy-900 mb-1">
                    {t('contactYourEmail')} <span className="text-status-error">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('contactEmailPlaceholder')}
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-electric-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-navy-900 mb-1">
                  {t('contactSubject')}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder={t('contactSubjectPlaceholder')}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-electric-500"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-navy-900 mb-1">
                  {t('contactYourMessage')} <span className="text-status-error">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t('contactMessagePlaceholder')}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-electric-500 resize-y"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-electric-500 text-white font-semibold px-6 py-3 rounded-xl hover:bg-electric-600 transition-colors shadow-sm text-sm"
              >
                <Send size={15} /> {t('contactSubmit')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
