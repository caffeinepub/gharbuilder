import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Building2, HardHat, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../../backend";
import { UserRole } from "../../backend";
import { useSaveCallerUserProfile } from "../../hooks/useUserProfile";

const ROLE_OPTIONS = [
  {
    value: "client",
    label: "Client",
    desc: "I want to post construction projects",
    icon: User,
  },
  {
    value: "builder",
    label: "Builder / Contractor",
    desc: "I provide construction services",
    icon: Building2,
  },
  {
    value: "labour",
    label: "Skilled Labour",
    desc: "I offer skilled labour services",
    icon: HardHat,
  },
];

export default function ProfileSetupModal() {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const { mutateAsync: saveProfile, isPending } = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !selectedRole) {
      toast.error("Please fill in all required fields");
      return;
    }

    const profile: UserProfile = {
      name: name.trim(),
      bio: bio.trim(),
      location: location.trim(),
      role: UserRole.user,
      isActive: true,
      createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    };

    try {
      await saveProfile(profile);
      toast.success("Profile created successfully! Welcome to GharBuilder.");
    } catch {
      toast.error("Failed to create profile. Please try again.");
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="bg-[#0f0a1a] border border-purple-700/30 text-foreground max-w-md w-full">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <img
              src="/assets/generated/gharbuilder-logo.dim_256x256.png"
              alt="GharBuilder"
              className="w-10 h-10 rounded-lg"
            />
            <div>
              <DialogTitle className="font-display text-xl gradient-text">
                Welcome to GharBuilder!
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm">
                Set up your profile to get started
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 text-foreground"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Your Role <span className="text-destructive">*</span>
            </Label>
            <div className="grid grid-cols-1 gap-2">
              {ROLE_OPTIONS.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                    selectedRole === role.value
                      ? "border-purple-500 bg-purple-700/20 text-foreground"
                      : "border-purple-700/20 bg-[#1a0f2e] text-muted-foreground hover:border-purple-700/40"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      selectedRole === role.value
                        ? "bg-purple-700/40"
                        : "bg-purple-700/10"
                    }`}
                  >
                    <role.icon className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{role.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {role.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-medium">
              Location
            </Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Mumbai, Maharashtra"
              className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio
            </Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={3}
              className="bg-[#1a0f2e] border-purple-700/30 focus:border-purple-500 text-foreground resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending || !name.trim() || !selectedRole}
            className="w-full bg-purple-700 hover:bg-purple-600 text-white font-semibold py-3 rounded-xl transition-all duration-200 glow-purple-sm"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating Profile...
              </span>
            ) : (
              "Create Profile & Continue"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
