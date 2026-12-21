import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { buildApiUrl } from "@/lib/apiConfig";

const CheckIcon = () => (
  <svg className="w-4 h-4 flex-shrink-0 text-[#163791]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.25" d="M5 13l4 4L19 7"></path></svg>
);

export default function StayUpdated() {
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    try {
      const response = await fetch(buildApiUrl("/api/send-email"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Newsletter subscriber",
          email: email.trim(),
          subject: "Newsletter subscription",
          message: "Please add me to the Autonex newsletter.",
          inquiryType: "general",
        }),
      });
      if (response.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="relative w-full section-y bg-white">
      <motion.div
        className="relative z-10 container-site text-center text-[#1a2236]"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="section-head !mb-0">
          <h2 className="section-title">
            Stay <span>Updated</span>
          </h2>
          <p className="section-lead">
            Subscribe to our newsletter to receive the latest updates, insights,
            and news about our services and technologies.
          </p>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-[rgba(26,34,54,0.72)]">
          <li className="flex items-center gap-2">
            <CheckIcon />
            <span>No spam</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon />
            <span>Unsubscribe anytime</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon />
            <span>Max twice a month</span>
          </li>
        </ul>

        <form onSubmit={handleSubscribe} className="mt-8 flex flex-col sm:flex-row w-full max-w-md mx-auto items-stretch gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "submitting") setStatus("idle");
            }}
            aria-label="Email address"
            placeholder="Enter your email"
            className="flex-grow min-h-[48px] rounded-xl bg-white border border-[rgba(22,55,145,0.14)] px-4 py-3 text-[15px] text-[#1a2236] placeholder:text-[rgba(26,34,54,0.56)] transition-[border-color,box-shadow] duration-fast ease-brand hover:border-[rgba(22,55,145,0.24)] focus:outline-none focus-visible:outline-none focus:border-[#2F5FB3] focus:ring-4 focus:ring-[rgba(98,170,222,0.18)]"
          />
          <button type="submit" className="btn-primary disabled:opacity-70" disabled={status === "submitting"}>
            {status === "submitting" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>

        <p role="status" aria-live="polite" className={`text-sm mt-3 min-h-5 ${status === "error" ? "text-red-600" : "text-[#163791]"}`}>
          {status === "success" && "Thanks! You're subscribed."}
          {status === "error" && "Something went wrong. Please try again."}
        </p>

        <p className="text-sm text-[rgba(26,34,54,0.56)] mt-1 max-w-md mx-auto text-center">
          By subscribing, you agree to our <Link href="/privacy" className="text-[#163791] font-medium underline-offset-2 hover:underline">Privacy Policy</Link>
        </p>
      </motion.div>
    </section>
  );
}
