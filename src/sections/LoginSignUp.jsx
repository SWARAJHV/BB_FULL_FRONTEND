import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { loadSlim } from "@tsparticles/slim";
import Particles, { initParticlesEngine } from "@tsparticles/react";

export default function LoginSignup() {
  const [role, setRole] = useState("user");
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [signin, setSignin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      // you can initiate the tsParticles instance (engine) here, adding custom shapes or presets
      // this loads the tsparticles package bundle, it's the easiest method for getting everything ready
      // starting from v2 you can add only the features you need reducing the bundle size
      // await loadAll(engine);
      // await loadFull(engine);
      await loadSlim(engine);
      // await loadBasic(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesLoaded = (container) => {
    console.log(container);
  };

  // HandlesSubmit
  function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (tab === "signin") {
      if (!signin.email || !signin.password) {
        setMessage("Please fill in email and password.");
        return;
      }
      // Placeholder: integrate our API call here
      console.log("SIGN IN", { role, ...signin });
      setMessage(`Signed in as ${role.toUpperCase()} (demo).`);
    } else {
      if (!signup.name || !signup.email || !signup.password) {
        setMessage("Please fill in all fields.");
        return;
      }
      console.log("SIGN UP", { role, ...signup });
      setMessage(`Account created for ${role.toUpperCase()} (demo).`);
    }
  }

  const bgGradient =
    "bg-gradient-to-br from-[#2b003f] via-[#3b0066] to-[#57008d]";

  return (
    <div
      className={`min-h-screen ${bgGradient} flex items-center justify-center p-4`}
    >
      {init && (
        <Particles
          id="tsparticles"
          particlesLoaded={particlesLoaded}
          options={{
            fpsLimit: 120,
            interactivity: {
              events: {
                onClick: {
                  enable: true,
                  mode: "push",
                },
                onHover: {
                  enable: true,
                  mode: "repulse",
                },
                resize: true,
              },
              modes: {
                push: {
                  quantity: 4,
                },
                repulse: {
                  distance: 200,
                  duration: 0.4,
                },
              },
            },
            particles: {
              color: {
                value: "#ffffff",
              },
              links: {
                color: "#ffffff",
                distance: 150,
                enable: true,
                opacity: 0.5,
                width: 1,
              },
              move: {
                direction: "none",
                enable: true,
                outModes: {
                  default: "bounce",
                },
                random: false,
                speed: 6,
                straight: false,
              },
              number: {
                density: {
                  enable: true,
                  area: 800,
                },
                value: 80,
              },
              opacity: {
                value: 0.5,
              },
              shape: {
                type: "circle",
              },
              size: {
                value: { min: 1, max: 5 },
              },
            },
            detectRetina: true,
          }}
        />
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md"
      >
        {/* Brand header */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shadow-md">
              {/* Simple hexagon-ish logo */}
              <div className="h-10 w-2 rotate-45 bg-white/90 rounded" />
            </div>
            <span className="text-white text-2xl font-semibold tracking-wide">
              BudgetBounty
            </span>
          </div>
          <p className="text-white/70 text-sm mt-2">Secure access portal</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-5 border border-white/15">
          {/* Mode selector */}
          <div
            className="grid grid-cols-2 gap-2 mb-4"
            role="tablist"
            aria-label="Select role"
          >
            {["user", "admin"]?.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={
                  "rounded-xl py-2 text-sm font-medium transition shadow-sm focus:outline-none focus:ring-2 focus:ring-white " +
                  (role === r
                    ? "bg-white text-[#3b0066]"
                    : "bg-white/10 text-white hover:bg-white/20")
                }
                aria-pressed={role === r}
              >
                {r === "user" ? "User" : "Admin"}
              </button>
            ))}
          </div>

          {/* Tabs */}
          <div
            className="flex gap-1 bg-white/10 p-1 rounded-xl mb-4"
            role="tablist"
            aria-label="Choose action"
          >
            {role === "admin" ? (
              <button
                onClick={() => setTab("signin")}
                className={
                  "flex-1 rounded-lg py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-white " +
                  (tab === "signin"
                    ? "bg-white text-[#3b0066]"
                    : "text-white hover:bg-white/20")
                }
                aria-selected={tab === "signin"}
              >
                Sign in
              </button>
            ) : (
              <>
                {[
                  { id: "signin", label: "Sign in" },
                  { id: "signup", label: "Sign up" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={
                      "flex-1 rounded-lg py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-white " +
                      (tab === t.id
                        ? "bg-white text-[#3b0066]"
                        : "text-white hover:bg-white/20")
                    }
                    aria-selected={tab === t.id}
                  >
                    {t.label}
                  </button>
                ))}
              </>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {tab === "signup" && (
              <div>
                <label
                  className="block text-xs text-white/80 mb-1"
                  htmlFor="name"
                >
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  value={signup.name}
                  onChange={(e) =>
                    setSignup({ ...signup, name: e.target.value })
                  }
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label
                className="block text-xs text-white/80 mb-1"
                htmlFor="email"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={tab === "signin" ? signin.email : signup.email}
                onChange={(e) =>
                  tab === "signin"
                    ? setSignin({ ...signin, email: e.target.value })
                    : setSignup({ ...signup, email: e.target.value })
                }
                placeholder="name@example.com"
                className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                autoComplete="email"
              />
            </div>

            <div>
              <label
                className="block text-xs text-white/80 mb-1"
                htmlFor="password"
              >
                {tab === "signup" ? "Create password" : "Password"}
              </label>
              <input
                id="password"
                type="password"
                value={tab === "signin" ? signin.password : signup.password}
                onChange={(e) =>
                  tab === "signin"
                    ? setSignin({ ...signin, password: e.target.value })
                    : setSignup({ ...signup, password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/20 bg-white/90 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#ffbb00]"
                autoComplete={tab === "signup" ? "new-password" : "current-password"}
                minLength={6}
              />
              <p className="text-[10px] mt-1 text-white/70">
                {tab === "signup"
                  ? "Use at least 6 characters."
                  : "Keep your credentials confidential."}
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#ffbb00] text-[#2b003f] font-semibold py-2 shadow hover:brightness-95 transition focus:outline-none focus:ring-2 focus:ring-white"
            >
              {tab === "signin" ? "Sign in" : "Create account"}
            </button>

            {message && (
              <div className="rounded-lg bg-white/15 border border-white/20 p-2 text-center text-xs text-white">
                {message}
              </div>
            )}
          </form>

          <div className="mt-4 text-[11px] text-white/70 text-center">
            By continuing, you agree to the{" "}
            <a href="#" className="underline hover:text-white">
              Terms
            </a>{" "}
            and{" "}
            <a href="#" className="underline hover:text-white">
              Privacy
            </a>
            .
          </div>
        </div>

        <footer className="text-center text-white/60 text-xs mt-6">
          © {new Date().getFullYear()} BudgetBounty
        </footer>
      </motion.div>
    </div>
  );
}
