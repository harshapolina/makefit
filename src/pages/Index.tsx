import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shirt, Sparkles, Image } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[image:var(--gradient-warm)] p-6">
      {/* Decorative blurred gradients */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative w-full max-w-6xl text-center">
        <div className="mb-10 inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-[var(--shadow-soft)]">
          <Shirt className="h-12 w-12" />
        </div>

        <h1 className="mb-5 bg-gradient-to-r from-primary via-foreground to-accent bg-clip-text text-transparent text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight">
          Smart Wardrobe
        </h1>

        <p className="mx-auto mb-10 max-w-2xl text-base sm:text-lg md:text-xl text-muted-foreground">
          Organize your closet, discover new outfit combinations, and get AI-powered style
          suggestions tailored to any occasion.
        </p>

        <div className="mb-14 flex flex-wrap items-center justify-center gap-4">
          <Button
            size="lg"
            onClick={() => navigate("/dashboard")}
            className="text-base sm:text-lg px-7 sm:px-8 shadow-md hover:shadow-lg transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5"
          >
            Get Started
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate("/auth")}
            className="text-base sm:text-lg px-7 sm:px-8 backdrop-blur supports-[backdrop-filter]:bg-card/60"
          >
            Sign In
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 md:gap-8">
          <div className="group rounded-xl border border-border/60 bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60 p-6 shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-1">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Image className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Upload & Organize</h3>
            <p className="text-sm text-muted-foreground">
              Add photos of your clothes and organize them by type, season, and occasion
            </p>
          </div>

          <div className="group rounded-xl border border-border/60 bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60 p-6 shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-1">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
              <Sparkles className="h-6 w-6 text-accent" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">AI Outfit Suggestions</h3>
            <p className="text-sm text-muted-foreground">
              Get personalized outfit recommendations powered by Google Gemini AI
            </p>
          </div>

          <div className="group rounded-xl border border-border/60 bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60 p-6 shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-1">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Shirt className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Save & Reuse</h3>
            <p className="text-sm text-muted-foreground">
              Save your favorite outfits and access them anytime for quick styling
            </p>
          </div>
        </div>

        {/* Extra Sections */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
          <div className="rounded-2xl p-8 border bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60 shadow-[var(--shadow-card)]">
            <h3 className="text-2xl font-semibold mb-3">Why Smart Wardrobe?</h3>
            <p className="text-muted-foreground mb-4">Free up time and decision fatigue with a personal stylist in your pocket.</p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>AI pairing for any occasion</li>
              <li>Track and reuse favorite outfits</li>
              <li>Plan ahead for trips and seasons</li>
            </ul>
          </div>
          <div className="rounded-2xl p-8 border bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60 shadow-[var(--shadow-card)]">
            <h3 className="text-2xl font-semibold mb-3">How it Works</h3>
            <p className="text-muted-foreground mb-4">Upload items, set filters, and get tailored looks instantly.</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-4 rounded-lg bg-secondary">1. Add items</div>
              <div className="p-4 rounded-lg bg-secondary">2. Pick occasion</div>
              <div className="p-4 rounded-lg bg-secondary">3. Get outfits</div>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-10 rounded-2xl p-8 bg-gradient-to-r from-primary to-accent text-primary-foreground">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-semibold">Level up your daily look</h3>
              <p className="text-sm opacity-90">Tap into AI styling made for your wardrobe.</p>
            </div>
            <Button size="lg" variant="secondary" onClick={() => navigate("/outfit-suggestions")} className="text-primary">Try AI Suggestions</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
