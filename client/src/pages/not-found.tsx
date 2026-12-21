import { AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f7f9fc]">
      <Header />
      <main
        className="flex-1 flex items-center justify-center container-site pb-16"
        style={{ paddingTop: "var(--header-offset)" }}
      >
        <div className="w-full max-w-md p-8 text-center rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)]">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef3fb] text-[#163791]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1a2236]">
            Page not found
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-[rgba(26,34,54,0.72)]">
            The page you're looking for doesn't exist or may have moved.
          </p>

          <Link href="/" className="btn-primary mt-7 inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
