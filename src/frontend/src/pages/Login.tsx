import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import CreatedByLavhi from "../components/common/CreatedByLavhi";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Login() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const navigate = useNavigate();
  const isLoggingIn = loginStatus === "logging-in";

  useEffect(() => {
    if (identity) {
      navigate({ to: "/dashboard" });
    }
  }, [identity, navigate]);

  return (
    <div className="min-h-screen bg-[#080810] text-foreground flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow blobs */}
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-purple-700/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-200px] left-1/4 w-[400px] h-[400px] rounded-full bg-purple-900/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        {/* Logo */}
        <img
          src="/assets/generated/gharbuilder-logo.dim_256x256.png"
          alt="GharBuilder"
          className="w-16 h-16 rounded-2xl mb-6 shadow-lg shadow-purple-900/40"
        />

        {/* Heading */}
        <h1 className="font-display text-4xl font-bold gradient-text mb-2 text-center">
          Welcome Back
        </h1>
        <p className="text-muted-foreground text-center mb-10">
          Sign in to continue building your future
        </p>

        {/* Card */}
        <div className="glass-card w-full rounded-2xl p-8 flex flex-col items-center gap-6">
          <div className="w-14 h-14 rounded-full bg-purple-700/20 flex items-center justify-center border border-purple-700/30">
            <ShieldCheck className="w-7 h-7 text-purple-400" />
          </div>
          <div className="text-center">
            <h2 className="font-semibold text-lg mb-1">Secure Login</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              GharBuilder uses Internet Identity for secure, passwordless
              authentication. No username or password required.
            </p>
          </div>

          <Button
            data-ocid="login.primary_button"
            onClick={login}
            disabled={isLoggingIn}
            className="w-full bg-purple-700 hover:bg-purple-600 text-white py-3 rounded-xl font-semibold text-base glow-purple transition-all duration-200"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Connecting...
              </span>
            ) : (
              "Login with Internet Identity"
            )}
          </Button>

          <p className="text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
              data-ocid="login.link"
            >
              Register
            </Link>
          </p>
        </div>

        <div className="mt-10">
          <CreatedByLavhi />
        </div>
      </div>
    </div>
  );
}
