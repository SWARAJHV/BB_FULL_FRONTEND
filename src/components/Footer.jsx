
import React from "react";
import { LayoutGrid } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="w-full border-t"
      role="contentinfo"
      style={{
        background: "white",
        borderColor: "rgba(124,58,237,0.06)", 
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-5 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left: Logo + Links */}
          <div className="flex items-center gap-4 flex-wrap">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-white"
              aria-hidden="true"
              style={{
                background: "linear-gradient(90deg,#8b5cf6,#7c3aed)",
                boxShadow: "0 8px 22px rgba(124,58,237,0.12)",
              }}
            >
              BB
            </div>

            <nav aria-label="Footer links" className="flex items-center gap-4 flex-wrap">
              <FooterLink href="#" label="u1" />
              <FooterLink href="#" label="u2" />
              <FooterLink href="#" label="u3" />
            </nav>
          </div>

          {/* Right: Brand name + Copyright */}
          <div className="text-sm text-center md:text-right" style={{ color: "#6b21a8" }}>
            <div className="flex items-center gap-2 justify-center md:justify-end">
              <LayoutGrid className="w-4 h-4" style={{ color: "#7c3aed" }} />
              <span style={{ fontWeight: 600 }}>Budget Bounty</span>
            </div>
              <span style={{                
                color: "#6b7280",
                fontSize: "clamp(0.75rem, 1.6vw, 0.8125rem)",
                fontWeight: "bold",}}>Squad-4 (Sajin Kamaraj)</span>

            <div className="mt-1" style={{                 
                color: "#6b7280",
                fontSize: "clamp(0.75rem, 1.6vw, 0.8125rem)",
                fontWeight: "bold",}}>
              © {new Date().getFullYear()} Budget Bounty — All rights reserved
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, label }) {
  return (
    <a
      href={href}
      className="text-sm rounded-md px-2 py-1 transition-colors"
      style={{
        color: "#5b21b6",
        textDecoration: "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(124,58,237,0.06)";
        e.currentTarget.style.textDecoration = "underline";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.textDecoration = "none";
      }}
      aria-label={label}
    >
      {label}
    </a>
  );
}
