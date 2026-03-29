import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  HardHat,
  Loader2,
  type LucideIcon,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend";
import { UserRole } from "../backend";
import CreatedByLavhi from "../components/common/CreatedByLavhi";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveCallerUserProfile } from "../hooks/useUserProfile";

type RoleOption = {
  value: UserRole;
  label: string;
  desc: string;
  icon: LucideIcon;
};

const ROLES: RoleOption[] = [
  {
    value: UserRole.user,
    label: "Client",
    desc: "Post projects & hire builders",
    icon: User,
  },
  {
    value: UserRole.guest,
    label: "Builder / Contractor",
    desc: "Bid on projects & grow your business",
    icon: Building2,
  },
  {
    value: UserRole.guest,
    label: "Skilled Labour",
    desc: "Find work on construction sites",
    icon: HardHat,
  },
];

export default function Register() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const { mutateAsync: saveProfile, isPending } = useSaveCallerUserProfile();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [nameError, setNameError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLoggingIn = loginStatus === "logging-in";

  // After login succeeds and we have an identity, submit the profile
  useEffect(() => {
    if (identity && isSubmitting) {
      void handleSave();
    }
  }, [identity, isSubmitting]); // eslint-disable-line

  const validate = () => {
    let valid = true;
    if (!name.trim()) {
      setNameError("Full name is required");
      valid = false;
    } else {
      setNameError("");
    }
    if (!selectedRole) {
      setRoleError("Please select a role");
      valid = false;
    } else {
      setRoleError("");
    }
    return valid;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const profile: UserProfile = {
      name: name.trim(),
      role: selectedRole ?? UserRole.user,
      location: location.trim(),
      bio: bio.trim(),
      createdAt: BigInt(0),
      isActive: true,
    };
    try {
      await saveProfile(profile);
      toast.success("Account created! Welcome to GharBuilder.");
      navigate({ to: "/dashboard" });
    } catch {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!identity) {
      setIsSubmitting(true);
      try {
        await login();
      } catch {
        setIsSubmitting(false);
        toast.error("Login failed. Please try again.");
      }
    } else {
      await handleSave();
    }
  };

  const isBusy = isLoggingIn || isPending;

  return (
    <div className="min-h-screen bg-[#080810] text-foreground flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background glow blobs */}
      <div className="absolute top-[-200px] right-1/4 w-[500px] h-[500px] rounded-full bg-purple-800/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-100px] left-1/3 w-[400px] h-[400px] rounded-full bg-purple-900/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg flex flex-col items-center">
        {/* Logo */}
        <img
          src="/assets/generated/gharbuilder-logo.dim_256x256.png"
          alt="GharBuilder"
          className="w-16 h-16 rounded-2xl mb-6 shadow-lg shadow-purple-900/40"
        />

        <h1 className="font-display text-4xl font-bold gradient-text mb-2 text-center">
          Join GharBuilder
        </h1>
        <p className="text-muted-foreground text-center mb-10">
          Create your account to get started
        </p>

        <form
          data-ocid="register.modal"
          onSubmit={handleSubmit}
          className="glass-card w-full rounded-2xl p-8 flex flex-col gap-6"
        >
          {/* Full Name */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Full Name <span className="text-purple-400">*</span>
            </Label>
            <Input
              id="name"
              data-ocid="register.input"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#0f0a1a] border-purple-700/30 focus:border-purple-600 rounded-lg"
            />
            {nameError && (
              <p
                data-ocid="register.error_state"
                className="text-red-400 text-xs"
              >
                {nameError}
              </p>
            )}
          </div>

          {/* Role selection */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">
              Role <span className="text-purple-400">*</span>
            </Label>
            <div className="grid grid-cols-1 gap-3">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const selected = selectedRole === role.value;
                return (
                  <button
                    key={role.label}
                    type="button"
                    data-ocid="register.radio"
                    onClick={() => setSelectedRole(role.value)}
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                      selected
                        ? "border-purple-600 bg-purple-700/20"
                        : "border-purple-700/20 bg-[#0f0a1a] hover:border-purple-700/50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        selected ? "bg-purple-700" : "bg-purple-700/20"
                      }`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{role.label}</p>
                      <p className="text-muted-foreground text-xs">
                        {role.desc}
                      </p>
                    </div>
                    {selected && (
                      <div className="ml-auto w-4 h-4 rounded-full bg-purple-500 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            {roleError && (
              <p
                data-ocid="register.role_error"
                className="text-red-400 text-xs"
              >
                {roleError}
              </p>
            )}
          </div>

          {/* Location */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="location" className="text-sm font-medium">
              Location{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Input
              id="location"
              data-ocid="register.location_input"
              placeholder="e.g. Mumbai, Maharashtra"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-[#0f0a1a] border-purple-700/30 focus:border-purple-600 rounded-lg"
            />
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Textarea
              id="bio"
              data-ocid="register.textarea"
              placeholder="Tell us about yourself or your business..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="bg-[#0f0a1a] border-purple-700/30 focus:border-purple-600 rounded-lg resize-none"
            />
          </div>

          <Button
            type="submit"
            data-ocid="register.submit_button"
            disabled={isBusy}
            className="w-full bg-purple-700 hover:bg-purple-600 text-white py-3 rounded-xl font-semibold text-base glow-purple transition-all duration-200"
          >
            {isBusy ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                {isLoggingIn ? "Connecting..." : "Creating Account..."}
              </span>
            ) : (
              "Create Account & Continue"
            )}
          </Button>

          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
              data-ocid="register.link"
            >
              Login
            </Link>
          </p>
        </form>

        <div className="mt-10">
          <CreatedByLavhi />
        </div>
      </div>
    </div>
  );
}
