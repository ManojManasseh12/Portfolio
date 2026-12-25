import { useEffect, useRef, useState } from 'react';
import { personalInfo, socialLinks, emailjsConfig } from '../data/portfolioData';
import SectionHeader from './SectionHeader';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE_LENGTH = 10;
const FEEDBACK_RESET_MS = 6000;

const validateFields = ({ firstName, email, message, permission }) => {
  const errors = {};

  if (!firstName) {
    errors.firstName = 'Please enter your first name.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address, like name@example.com.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Please add a little more detail (at least ${MIN_MESSAGE_LENGTH} characters).`;
  }

  if (!permission) {
    errors.permission = 'Please confirm I can contact you at this email address.';
  }

  return errors;
};

const fieldClass = (hasError, extra = '') =>
  `w-full bg-transparent border-b pb-3 text-base md:text-lg focus:outline-none focus:border-brand-400 transition-colors placeholder-white/55 font-medium rounded-none ${hasError ? 'border-danger-400' : 'border-white/40'} ${extra}`;

const FieldError = ({ id, message }) =>
  message ? (
    <p id={id} role="alert" className="mt-2 text-xs font-medium text-danger-300">
      {message}
    </p>
  ) : null;

const Contact = () => {
  const formRef = useRef(null);
  const firstNameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const permissionRef = useRef(null);
  const resetTimerRef = useRef(null);

  const [status, setStatus] = useState('idle'); // idle, sending, success, error
  const [feedback, setFeedback] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => () => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
  }, []);

  const scheduleReset = (delay = FEEDBACK_RESET_MS) => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setStatus('idle');
      setFeedback('');
      setFieldErrors({});
      resetTimerRef.current = null;
    }, delay);
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;

    const form = formRef.current;
    const firstName = form.querySelector('#firstName')?.value.trim() || '';
    const lastName = form.querySelector('#lastName')?.value.trim() || '';
    const email = form.querySelector('#email')?.value.trim() || '';
    const message = form.querySelector('#message')?.value.trim() || '';
    const permission = Boolean(form.querySelector('#permission')?.checked);

    const errors = validateFields({ firstName, email, message, permission });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus('error');
      setFeedback('Please fix the highlighted fields.');
      const firstInvalid = ['firstName', 'email', 'message', 'permission'].find((key) => errors[key]);
      const targetRef = {
        firstName: firstNameRef,
        email: emailRef,
        message: messageRef,
        permission: permissionRef,
      }[firstInvalid];
      targetRef?.current?.focus();
      scheduleReset();
      return;
    }

    setFieldErrors({});
    setStatus('sending');
    setFeedback('');

    try {
      const serviceId = emailjsConfig?.serviceId;
      const templateId = emailjsConfig?.templateId;
      const publicKey = emailjsConfig?.publicKey;

      const isEmailJsValid =
        serviceId &&
        serviceId !== 'YOUR_EMAILJS_SERVICE_ID' &&
        templateId &&
        templateId !== 'YOUR_EMAILJS_TEMPLATE_ID' &&
        publicKey &&
        publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY';

      if (isEmailJsValid) {
        // Send through EmailJS
        const templateParams = {
          from_name: `${firstName} ${lastName}`.trim(),
          first_name: firstName,
          last_name: lastName,
          from_email: email,
          reply_to: email,
          email: email,
          to_name: personalInfo.name || 'Manoj',
          message: message,
        };

        // Load EmailJS on demand so the SDK stays out of the initial bundle.
        const { default: emailjs } = await import('@emailjs/browser');
        await emailjs.send(serviceId, templateId, templateParams, publicKey);
      } else {
        // Fallback: Send directly to Manoj's inbox via Formsubmit
        const recipientEmail = personalInfo.emails.primary || 'manojithesh1205@gmail.com';
        const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            name: `${firstName} ${lastName}`.trim(),
            email: email,
            message: message,
            _subject: `Portfolio Contact from ${firstName} ${lastName}`.trim(),
            _captcha: 'false',
          }),
        });

        if (!response.ok) {
          throw new Error(`FormSubmit returned HTTP ${response.status}.`);
        }
      }

      setStatus('success');
      setFeedback('Message sent successfully! I will get back to you soon.');
      formRef.current?.reset();
      scheduleReset();
    } catch (err) {
      console.error('Contact submission failed:', err);
      setStatus('error');
      setFeedback('Your message could not be sent. Please try again or email me directly.');
      scheduleReset();
    }
  };

  return (
    <section
      id="contact"
      className="bg-navy pt-20 md:pt-24 pb-20 md:pb-24 px-6 md:px-12 w-full relative overflow-hidden font-sans border-t border-white/10 scroll-mt-20 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:80px_80px]"
    >
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-brand-600/10 rounded-full blur-[180px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">

        <SectionHeader
          eyebrow="Reach Me"
          title={<>Let's connect & build <span className="text-brand">together</span>.</>}
          description="Have a project in mind, an opportunity, or a question? Send me a message below or connect directly on LinkedIn."
          descriptionClassName="max-w-xl"
          className="mb-12 md:mb-16"
        />

        {/* Form Card */}
        <div
          data-aos="fade-up"
          data-aos-delay="100"
          className="bg-surface w-full rounded-2xl md:rounded-3xl p-6 sm:p-10 md:p-14 lg:p-16 text-white shadow-[0_25px_60px_rgba(82,222,197,0.08)] border border-brand-400/20"
        >
          {/* Top Card Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10 pb-8 border-b border-white/15">
            <div className="text-xs md:text-sm font-bold tracking-[0.25em] uppercase opacity-95 flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white"></span>
              Send A Message
            </div>

            {/* LinkedIn Quick Link */}
            <a
              href={socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-white/10 hover:bg-white hover:text-brand-700 border border-white/25 px-5 py-2.5 rounded-full transition-all duration-[var(--motion-standard)] ease-out-expo active:scale-95 shadow-sm"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              Connect on LinkedIn
            </a>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-8 w-full">
            <div className="flex flex-col md:flex-row gap-8 md:gap-14 w-full">
              {/* Left Column */}
              <div className="flex-1 flex flex-col gap-6">
                <div>
                  <label htmlFor="firstName" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                    First Name <span className="text-brand-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={firstNameRef}
                    type="text"
                    id="firstName"
                    name="first_name"
                    autoComplete="given-name"
                    placeholder="Manoj"
                    required
                    aria-invalid={fieldErrors.firstName ? 'true' : undefined}
                    aria-describedby={fieldErrors.firstName ? 'firstName-error' : undefined}
                    onChange={() => clearFieldError('firstName')}
                    className={fieldClass(Boolean(fieldErrors.firstName))}
                  />
                  <FieldError id="firstName-error" message={fieldErrors.firstName} />
                </div>

                <div>
                  <label htmlFor="lastName" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                    Last Name <span className="normal-case tracking-normal text-white/55">(optional)</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="last_name"
                    autoComplete="family-name"
                    placeholder="R"
                    className={fieldClass(false)}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                    Email Address <span className="text-brand-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    type="email"
                    id="email"
                    name="user_email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    required
                    aria-invalid={fieldErrors.email ? 'true' : undefined}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    onChange={() => clearFieldError('email')}
                    className={fieldClass(Boolean(fieldErrors.email))}
                  />
                  <FieldError id="email-error" message={fieldErrors.email} />
                </div>
              </div>

              {/* Right Column */}
              <div className="flex-1 flex flex-col">
                <div className="relative h-full flex flex-col">
                  <label htmlFor="message" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                    Message <span className="text-brand-400" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    ref={messageRef}
                    id="message"
                    name="message"
                    placeholder="Tell me about the role, project or question..."
                    required
                    aria-invalid={fieldErrors.message ? 'true' : undefined}
                    aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                    onChange={() => clearFieldError('message')}
                    rows="5"
                    className={fieldClass(Boolean(fieldErrors.message), 'h-full min-h-[140px] md:min-h-[170px] resize-none')}
                  ></textarea>
                  <FieldError id="message-error" message={fieldErrors.message} />
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start md:items-end justify-between pt-4">
              {/* Permission Checkbox */}
              <div>
                <div className="flex items-start gap-3 text-xs md:text-sm font-medium text-white/90">
                  <input
                    ref={permissionRef}
                    type="checkbox"
                    id="permission"
                    name="permission"
                    defaultChecked
                    required
                    aria-invalid={fieldErrors.permission ? 'true' : undefined}
                    aria-describedby={fieldErrors.permission ? 'permission-error' : undefined}
                    onChange={() => clearFieldError('permission')}
                    className="mt-1 w-4 h-4 rounded border-white/40 bg-transparent accent-brand focus:ring-white focus:ring-offset-0 cursor-pointer"
                  />
                  <label htmlFor="permission" className="cursor-pointer max-w-[300px] leading-snug select-none">
                    I give permission to contact me at this email address.
                  </label>
                </div>
                <FieldError id="permission-error" message={fieldErrors.permission} />
              </div>

              {/* Direct Inquiry & Submit Button */}
              <div className="w-full md:w-auto flex flex-col sm:flex-row sm:items-end gap-6 justify-between">
                <div className="text-xs text-white/80 font-medium max-w-[260px] leading-relaxed">
                  Direct inquiries:{' '}
                  <a
                    href={`mailto:${personalInfo.emails.primary}`}
                    className="underline hover:text-white transition-colors break-all"
                  >
                    {personalInfo.emails.primary}
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  aria-busy={status === 'sending'}
                  className={`px-8 py-3.5 rounded-full border border-white text-white font-bold text-sm flex items-center justify-center gap-2.5 transition-all duration-[var(--motion-standard)] ease-out-expo group whitespace-nowrap shadow-lg cursor-pointer ${
                    status === 'sending'
                      ? 'opacity-60 cursor-not-allowed bg-white/10'
                      : status === 'success'
                      ? 'bg-brand-700 border-brand-500 text-white shadow-[0_0_20px_rgba(82,222,197,0.35)]'
                      : status === 'error'
                      ? 'bg-danger-900 border-danger-800 text-white'
                      : 'hover:bg-white hover:text-brand-700 hover:scale-105 active:scale-95'
                  }`}
                >
                  {status === 'sending' ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending...
                    </span>
                  ) : status === 'success' ? (
                    <span className="flex items-center gap-2 font-semibold">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                      Sent Successfully
                    </span>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Feedback banner */}
            {feedback && (
              <div
                role={status === 'error' ? 'alert' : 'status'}
                aria-live={status === 'error' ? 'assertive' : 'polite'}
                className="text-xs font-semibold py-2.5 px-4 rounded-xl text-center bg-white/15 backdrop-blur-sm border border-white/20 text-white animate-fade-in motion-reduce:animate-none"
              >
                {feedback}
              </div>
            )}
          </form>

        </div>
      </div>
    </section>
  );
};

export default Contact;
