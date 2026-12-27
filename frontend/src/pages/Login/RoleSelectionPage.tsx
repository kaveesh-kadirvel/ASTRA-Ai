import React, { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, Crown, Terminal, ArrowLeft, ArrowUpRight } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { AstraBrandMark } from "../../components/astra/AstraBrandMark";
import { motion } from "framer-motion";

export function RoleSelectionPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const containerVariants = {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#080a0d] text-[#f0f1eb] p-6 select-none overflow-hidden">
      {/* Subtle orbital/grid backdrop matching homepage */}
      <div className="pointer-events-none absolute inset-0 cyber-grid-overlay opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4ff4f]/[0.05] blur-[140px]" />

      {/* Back to homepage */}
      <Link
        to="/"
        className="absolute left-6 top-6 z-20 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#969b9b] transition-colors hover:text-[#d4ff4f]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to home</span>
      </Link>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full max-w-3xl flex-col items-center"
      >
        {/* Brand mark */}
        <motion.div variants={itemVariants} className="mb-2 flex items-center gap-3">
          <AstraBrandMark className="h-8 w-8" />
          <span className="text-2xl font-extrabold tracking-[-0.06em] text-[#f0f1eb]">
            ASTRA<span className="text-[#d4ff4f]">.</span>AI
          </span>
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="mb-8 font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#969b9b]"
        >
          Enterprise Security Operations Console
        </motion.p>

        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="text-center text-3xl font-semibold tracking-[-0.045em] text-[#f0f1eb] sm:text-4xl"
        >
          Welcome to <span className="text-[#d4ff4f]">ASTRA.AI</span>
        </motion.h1>
        <motion.p
          variants={itemVariants}
          className="mt-2.5 max-w-md text-center text-sm text-[#969b9b]"
        >
          Select your operational workspace to continue.
        </motion.p>

        {/* Role cards */}
        <motion.div
          variants={itemVariants}
          className="mt-10 grid w-full grid-cols-1 gap-5 md:grid-cols-2"
        >
          {/* Administrator */}
          <div
            onClick={() => navigate("/admin-login")}
            className="group relative flex h-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#111619] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#d4ff4f]/50 hover:bg-[#151d16]"
          >
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#d4ff4f]/25 bg-[#d4ff4f]/10 text-[#d4ff4f] transition-colors group-hover:bg-[#d4ff4f] group-hover:text-[#080a0d]">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#969b9b]">
                  01 / Full Access
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#f0f1eb]">
                  Administrator
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[#969b9b]">
                Manage endpoints, approve remediations, configure security policies, and monitor the entire organization.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#d4ff4f] px-4 py-3 text-xs font-bold text-[#080a0d] transition-transform group-hover:translate-x-0.5">
              <span>Continue as Administrator</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>

          {/* Security Analyst */}
          <div
            onClick={() => navigate("/analyst-login")}
            className="group relative flex h-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#111619] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-purple-400/50"
          >
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 text-purple-300 transition-colors group-hover:bg-purple-500 group-hover:text-white">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#969b9b]">
                  02 / Investigation
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#f0f1eb]">
                  Security Analyst
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[#969b9b]">
                Investigate alerts, trace attack paths, review vulnerabilities, and collaborate with Astra Intelligence.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-[#f0f1eb] transition-colors group-hover:border-purple-400/50 group-hover:bg-purple-500/20">
              <span>Continue as Analyst</span>
              <ArrowUpRight className="h-4 w-4 text-purple-300" />
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          variants={itemVariants}
          className="mt-14 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#6d7373]"
        >
          <Terminal className="h-3.5 w-3.5 text-[#d4ff4f]" />
          <span>ASTRA SOC Dispatcher // Multi-Role Gateway</span>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default RoleSelectionPage;
