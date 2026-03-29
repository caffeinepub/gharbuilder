import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  ChevronRight,
  FileText,
  MessageSquare,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { useEffect } from "react";
import CreatedByLavhi from "../components/common/CreatedByLavhi";
import HeroScene3D from "../components/three/HeroScene3D";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Landing() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity) {
      navigate({ to: "/dashboard" });
    }
  }, [identity, navigate]);

  const features = [
    {
      icon: Building2,
      title: "Post Projects",
      desc: "Clients post construction projects with detailed requirements and budgets.",
    },
    {
      icon: Users,
      title: "Find Experts",
      desc: "Connect with verified builders and skilled labour for any project.",
    },
    {
      icon: FileText,
      title: "Quote System",
      desc: "Receive competitive quotes and choose the best fit for your project.",
    },
    {
      icon: MessageSquare,
      title: "Direct Chat",
      desc: "Communicate directly with builders and clients in real-time.",
    },
    {
      icon: Shield,
      title: "Verified Profiles",
      desc: "All users are verified with role-based access and trust scores.",
    },
    {
      icon: Zap,
      title: "Fast Matching",
      desc: "AI-powered matching connects you with the right professionals instantly.",
    },
  ];

  const stats = [
    { value: "10K+", label: "Projects Completed" },
    { value: "5K+", label: "Verified Builders" },
    { value: "98%", label: "Client Satisfaction" },
    { value: "\u20b950Cr+", label: "Projects Value" },
  ];

  return (
    <div className="min-h-screen bg-[#080810] text-foreground overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#080810]/80 backdrop-blur-md border-b border-purple-700/20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/gharbuilder-logo.dim_256x256.png"
            alt="GharBuilder"
            className="w-9 h-9 rounded-lg"
          />
          <span className="font-display font-bold text-xl gradient-text">
            GharBuilder
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button
              data-ocid="nav.login_button"
              variant="outline"
              className="border-purple-700/50 text-purple-300 hover:bg-purple-700/20 px-5 py-2 rounded-lg font-medium transition-all duration-200"
            >
              Login
            </Button>
          </Link>
          <Link to="/register">
            <Button
              data-ocid="nav.register_button"
              className="bg-purple-700 hover:bg-purple-600 text-white px-5 py-2 rounded-lg font-medium transition-all duration-200 glow-purple-sm"
            >
              Register
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* 3D Background */}
        <div className="absolute inset-0 z-0">
          <HeroScene3D />
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#080810]/60 via-transparent to-[#080810]" />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#080810]/40 via-transparent to-[#080810]/40" />

        {/* Hero Content */}
        <div className="relative z-20 text-center px-6 max-w-4xl mx-auto pt-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-700/20 border border-purple-700/40 text-purple-300 text-sm font-medium mb-8 animate-fade-in">
            <Star className="w-4 h-4 fill-purple-400 text-purple-400" />
            India&apos;s #1 Construction Marketplace
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
            <span className="gradient-text">Build Your Dream,</span>
            <br />
            <span className="text-foreground">Connect with Experts</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in">
            GharBuilder connects homeowners with verified builders, contractors,
            and skilled labour. Post your project, receive quotes, and build
            with confidence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
            <Link to="/register">
              <Button
                data-ocid="hero.register_button"
                size="lg"
                className="bg-purple-700 hover:bg-purple-600 text-white px-8 py-4 text-lg rounded-xl font-semibold transition-all duration-200 glow-purple animate-pulse-glow"
              >
                <span className="flex items-center gap-2">
                  Start Building Today
                  <ChevronRight className="w-5 h-5" />
                </span>
              </Button>
            </Link>
            <Link to="/login">
              <Button
                data-ocid="hero.login_button"
                variant="outline"
                size="lg"
                className="border-purple-700/50 text-purple-300 hover:bg-purple-700/20 px-8 py-4 text-lg rounded-xl font-semibold"
              >
                View Projects
              </Button>
            </Link>
          </div>

          {/* Created by Lavhi — placed below CTAs inside hero */}
          <div className="mt-10">
            <CreatedByLavhi />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="text-center glass-card rounded-2xl p-6"
            >
              <div className="font-display text-3xl font-bold gradient-text mb-2">
                {stat.value}
              </div>
              <div className="text-muted-foreground text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="gradient-text">Build Better</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A complete platform for managing construction projects from start
              to finish.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="glass-card rounded-2xl p-6 hover:border-purple-700/50 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-700/20 flex items-center justify-center mb-4 group-hover:bg-purple-700/30 transition-colors">
                  <feature.icon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center glass-card rounded-3xl p-12">
          <h2 className="font-display text-4xl font-bold mb-4">
            Ready to <span className="gradient-text">Get Started?</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of clients and builders already using GharBuilder.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                data-ocid="cta.register_button"
                size="lg"
                className="bg-purple-700 hover:bg-purple-600 text-white px-10 py-4 text-lg rounded-xl font-semibold glow-purple"
              >
                Create Free Account
              </Button>
            </Link>
            <Link to="/login">
              <Button
                data-ocid="cta.login_button"
                variant="outline"
                size="lg"
                className="border-purple-700/50 text-purple-300 hover:bg-purple-700/20 px-10 py-4 text-lg rounded-xl font-semibold"
              >
                Login with Internet Identity
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-purple-700/20 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/gharbuilder-logo.dim_256x256.png"
              alt="GharBuilder"
              className="w-7 h-7 rounded"
            />
            <span className="font-display font-semibold gradient-text">
              GharBuilder
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            \u00a9 {new Date().getFullYear()} GharBuilder. Built with{" "}
            <span className="text-purple-400">\u2665</span> using{" "}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
