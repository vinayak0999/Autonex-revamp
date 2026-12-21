import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { buildApiUrl } from "@/lib/apiConfig";
import heroImg from "@assets/generated_images/Industrial_monitoring_dashboard_mockup_02e09966.jpeg";
import { AlertCircle, Check, ChevronDown, Loader2 } from "lucide-react";
import StayUpdated from "@/components/StayUpdated";

type FormStatus = "idle" | "submitting" | "success" | "error";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function NewContact() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState("general");
  const [formStatus, setFormStatus] = useState<FormStatus>("idle");
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    company: "",
    phone: "+91 ",
    message: "",
    subject: "",
    service: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("submitting");

    const dataToSend = {
      ...formValues,
      phone: formValues.phone.trim() === "+91" ? "" : formValues.phone.trim(),
      inquiryType: activeTab,
    };

    try {
      const response = await fetch(buildApiUrl("/api/send-email"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        setFormStatus("success");
        setTimeout(() => {
          setFormValues({
            name: "",
            email: "",
            company: "",
            phone: "+91 ",
            message: "",
            subject: "",
            service: "",
          });
          formRef.current?.reset();
          setFormStatus("idle");
        }, 2500);
      } else {
        setFormStatus("error");
        setTimeout(() => setFormStatus("idle"), 4000);
      }
    } catch {
      setFormStatus("error");
      setTimeout(() => setFormStatus("idle"), 4000);
    }
  };

  useEffect(() => {
    setFormValues({
      name: "",
      email: "",
      company: "",
      phone: "+91 ",
      message: "",
      subject: "",
      service: "",
    });
    formRef.current?.reset();
    setFormStatus("idle");
  }, [activeTab]);

  // Shared field styling: white field, brand line border, sky focus ring.
  const fieldClass =
    "block w-full min-h-[48px] rounded-xl border border-[rgba(22,55,145,0.14)] bg-white px-4 py-3 text-[15px] text-[#1a2236] placeholder:text-[rgba(26,34,54,0.50)] transition-[border-color,box-shadow] duration-fast ease-out-expo hover:border-[rgba(22,55,145,0.24)] focus:outline-none focus-visible:outline-none focus:border-[#2F5FB3] focus:ring-4 focus:ring-[rgba(98,170,222,0.18)]";
  const labelClass = "block mb-2 text-sm font-medium text-[#1a2236]";
  const requiredMark = <span className="text-[#163791]" aria-hidden="true">*</span>;

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, ease: EASE, delay },
        };

  return (
    <div>
      <Header />

      <main>
        <div className="relative" ref={containerRef}>
          <div
            className="relative z-10 container-site pb-[var(--section-y)]"
            style={{ paddingTop: "calc(var(--header-offset) + var(--section-y))" }}
          >
            <motion.div className="section-head" {...reveal(0)}>
              <div className="eyebrow">
                <span>Get in Touch</span>
              </div>
              <h1 className="section-title">
                Let's Start a <span>Conversation</span>
              </h1>
              <p className="section-lead">
                We're eager to understand your business challenges and explore how we can help. Let's connect and create something amazing together.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 lg:items-stretch">
              <motion.div className="w-full min-w-0 lg:col-span-3 flex flex-col" {...reveal(0.15)}>
                <div className="flex-1 flex flex-col rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)] p-6 sm:p-8">
                  <div
                    className="mb-8 flex flex-wrap gap-2"
                    role="tablist"
                    aria-label="Inquiry type"
                  >
                    {[
                      { id: "general", label: "General Inquiry" },
                      { id: "business", label: "Business Partnership" },
                      { id: "support", label: "Technical Support" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-[40px] px-4 py-2 whitespace-nowrap rounded-full border text-sm font-medium transition-colors duration-fast ease-out-expo ${activeTab === tab.id
                            ? "bg-[#163791] border-[#163791] text-white"
                            : "bg-[#eef3fb] border-transparent text-[rgba(22,55,145,0.80)] hover:text-[#163791] hover:border-[rgba(22,55,145,0.20)]"
                          }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <form ref={formRef} onSubmit={handleSubmit} className="flex-1 flex flex-col gap-6">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1a2236] mb-2">
                        {activeTab === "general" && "Tell us about your project"}
                        {activeTab === "business" && "Partner with us"}
                        {activeTab === "support" && "Get technical assistance"}
                      </h3>
                      <p className="text-sm leading-relaxed text-[rgba(26,34,54,0.72)]">
                        {activeTab === "general" && "Fill out the form below and we'll get back to you within 24 hours."}
                        {activeTab === "business" && "Interested in becoming a partner? Let us know how we can collaborate."}
                        {activeTab === "support" && "Facing technical issues? Describe your problem and our team will assist you."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-5">
                      <div>
                        <label htmlFor="name" className={labelClass}>
                          Name {requiredMark}
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          autoComplete="name"
                          value={formValues.name}
                          onChange={handleChange}
                          required
                          className={fieldClass}
                          placeholder="Your full name"
                        />
                      </div>

                      <div>
                        <label htmlFor="email" className={labelClass}>
                          Email {requiredMark}
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          autoComplete="email"
                          value={formValues.email}
                          onChange={handleChange}
                          required
                          className={fieldClass}
                          placeholder="your.email@example.com"
                        />
                      </div>

                      <div>
                        <label htmlFor="company" className={labelClass}>
                          Company
                        </label>
                        <input
                          type="text"
                          id="company"
                          name="company"
                          autoComplete="organization"
                          value={formValues.company}
                          onChange={handleChange}
                          className={fieldClass}
                          placeholder="Your company name"
                        />
                      </div>

                      <div>
                        <label htmlFor="phone" className={labelClass}>
                          Phone
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          autoComplete="tel"
                          value={formValues.phone}
                          onChange={handleChange}
                          className={fieldClass}
                          placeholder="+91 98XXX XXXXX"
                        />
                      </div>

                      {activeTab === "general" && (
                        <div className="md:col-span-2">
                          <label htmlFor="subject" className={labelClass}>
                            Subject {requiredMark}
                          </label>
                          <input
                            type="text"
                            id="subject"
                            name="subject"
                            value={formValues.subject}
                            onChange={handleChange}
                            required={activeTab === "general"}
                            className={fieldClass}
                            placeholder="What is your inquiry about?"
                          />
                        </div>
                      )}

                      {(activeTab === "business" || activeTab === "support") && (
                        <div className="md:col-span-2">
                          <label htmlFor="service" className={labelClass}>
                            {activeTab === "business" ? "Partnership Type" : "Issue Category"} {requiredMark}
                          </label>
                          <div className="relative">
                            <select
                              id="service"
                              name="service"
                              value={formValues.service}
                              onChange={handleChange}
                              required={activeTab === "business" || activeTab === "support"}
                              className={`${fieldClass} appearance-none pr-11 cursor-pointer ${formValues.service ? "" : "text-[rgba(26,34,54,0.50)]"}`}
                            >
                              {activeTab === "business" && (
                                <>
                                  <option value="" disabled>
                                    Select partnership type
                                  </option>
                                  <option value="reseller">Reseller Partnership</option>
                                  <option value="technology">Technology Partner</option>
                                  <option value="implementation">Implementation Partner</option>
                                  <option value="consulting">Consulting Partner</option>
                                  <option value="other">Other</option>
                                </>
                              )}
                              {activeTab === "support" && (
                                <>
                                  <option value="" disabled>
                                    Select issue type
                                  </option>
                                  <option value="installation">Installation/Setup</option>
                                  <option value="error">Error/Bug</option>
                                  <option value="performance">Performance Issue</option>
                                  <option value="upgrade">Upgrade Assistance</option>
                                  <option value="integration">Integration Problem</option>
                                  <option value="other">Other</option>
                                </>
                              )}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgba(26,34,54,0.56)]"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Message grows to fill the card so its height matches the right column */}
                    <div className="flex-1 flex flex-col">
                        <label htmlFor="message" className={labelClass}>
                          Message {requiredMark}
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          value={formValues.message}
                          onChange={handleChange}
                          required
                          rows={5}
                          className={`${fieldClass} flex-1 min-h-[140px] resize-none leading-relaxed`}
                          placeholder={
                            activeTab === "general"
                              ? "Tell us about your project, goals, and requirements..."
                              : activeTab === "business"
                                ? "Describe how you'd like to partner with us..."
                                : "Please describe the issue you're experiencing in detail..."
                          }
                        />
                    </div>

                    <div className="mt-auto flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <div aria-live="polite" className="min-w-0">
                        {formStatus === "error" && (
                          <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                            <span>Could not send message. Check configuration and try again.</span>
                          </p>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={formStatus === "submitting" || formStatus === "success"}
                        className={`btn-primary w-full sm:w-auto sm:ml-auto flex-shrink-0 disabled:cursor-not-allowed disabled:transform-none ${formStatus === "submitting" ? "opacity-70" : ""}`}
                      >
                        {formStatus === "submitting" && (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        )}
                        {formStatus === "success" && (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        )}
                        {formStatus === "submitting"
                          ? "Sending..."
                          : formStatus === "success"
                            ? "Message Sent!"
                            : "Send Message"}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>

              <motion.div className="w-full min-w-0 lg:col-span-2 space-y-6" {...reveal(0.23)}>
                <div className="rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)] p-6 sm:p-7">
                  <h3 className="text-lg font-semibold text-[#1a2236] mb-6">
                    Connect With Us
                  </h3>
                  <div className="space-y-5">
                    {[
                      {
                        title: "Email Us",
                        value: "nikhilg@autonexai360.com",
                        href: "mailto:nikhilg@autonexai360.com",
                        icon: (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        )
                      },
                      {
                        title: "Call Us",
                        value: "+91 83698 11563",
                        href: "tel:+918369811563",
                        icon: (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        )
                      },
                      {
                        title: "Visit Us",
                        value: (
                          <>
                            Saki Vihar Rd, Opposite Mtnl Off, Tunga Village, Chandivali, Powai,
                            <br />
                            Mumbai, Maharashtra 400072
                          </>
                        ),
                        icon: (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )
                      }
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-[#eef3fb] flex items-center justify-center text-[#163791]">
                          {item.icon}
                        </div>
                        <div className="min-w-0 pt-0.5">
                          <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[rgba(26,34,54,0.56)] mb-1">{item.title}</h4>
                          {item.href ? (
                            <a href={item.href} className="text-[15px] leading-relaxed text-[#1a2236] break-words transition-colors duration-fast hover:text-[#163791] hover:underline underline-offset-2">{item.value}</a>
                          ) : (
                            <p className="text-[15px] leading-relaxed text-[#1a2236] break-words">{item.value}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 pt-6 border-t border-[rgba(22,55,145,0.08)]">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[rgba(26,34,54,0.56)] mb-3">Follow Us</h4>
                    <div className="flex gap-3">
                      {[
                        {
                          name: "LinkedIn",
                          url: "https://www.linkedin.com/company/autonex-ai/posts/?feedView=all",
                          icon: (
                            <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                          ),
                        },
                      ].map((platform, index) => (
                        <a
                          key={index}
                          href={platform.url}
                          className="w-11 h-11 rounded-xl bg-[#eef3fb] flex items-center justify-center text-[#163791] transition-colors duration-fast ease-out-expo hover:bg-[#163791] hover:text-white"
                          aria-label={`Follow us on ${platform.name}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {platform.icon}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)] p-6 sm:p-7">
                  <h3 className="text-lg font-semibold text-[#1a2236] mb-6">
                    Our Location
                  </h3>
                  <div className="aspect-video w-full rounded-[14px] overflow-hidden bg-[#f5f7fb] border border-[rgba(22,55,145,0.08)] relative">
                    <iframe
                      className="w-full h-full absolute inset-0 [filter:grayscale(0.6)_saturate(0.7)]"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.116099205!2d72.74109995!3d19.0822508!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1620030700000!5m2!1sen!2sin"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Office Location Map"
                    />
                  </div>
                  <div className="mt-6 pt-6 border-t border-[rgba(22,55,145,0.08)]">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[rgba(26,34,54,0.56)] mb-3">Business Hours</h4>
                    <dl className="space-y-2.5 text-[15px]">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[rgba(26,34,54,0.72)]">Monday - Friday</dt>
                        <dd className="text-[#1a2236] font-medium tabular-nums text-right">9:00 AM - 6:00 PM</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[rgba(26,34,54,0.72)]">Saturday</dt>
                        <dd className="text-[#1a2236] font-medium tabular-nums text-right">10:00 AM - 4:00 PM</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[rgba(26,34,54,0.72)]">Sunday</dt>
                        <dd className="text-[#1a2236] font-medium text-right">Closed</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        <StayUpdated />
      </main>
      <Footer hideCta />
    </div>
  );
}

const FaqAccordion = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const faqs = [
    { q: "What services do you offer?", a: "Precision-driven multimodal annotation for physical AI—expert labeling across computer vision, sensor fusion, and more to power your training pipeline with quality-controlled data." },
    { q: "How long does a project typically take?", a: "Project timelines vary based on complexity and scope, but we always aim for efficient delivery." },
    { q: "What is your pricing model?", a: "We offer flexible pricing models, including fixed-price and time & materials, tailored to your project needs." },
  ];

  return (
    <div className="space-y-4">
      {faqs.map((faq, index) => (
        <div key={index} className="border border-[rgba(22,55,145,0.08)] bg-[#f5f7fb] rounded-[14px]">
          <button
            onClick={() => setOpenFaq(openFaq === index ? null : index)}
            className="w-full flex justify-between items-center p-4 text-left text-[#1a2236] hover:bg-[#eef3fb] transition-colors"
          >
            <span className="font-medium">{faq.q}</span>
            <span className="text-[#163791] text-xl">{openFaq === index ? '-' : '+'}</span>
          </button>
          {openFaq === index && (
            <div className="p-4 border-t border-[rgba(22,55,145,0.08)] text-[rgba(26,34,54,0.72)]">
              {faq.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};