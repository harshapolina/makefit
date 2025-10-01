import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shirt, Sparkles, Image } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8 inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full">
          <Shirt className="w-10 h-10 text-primary-foreground" />
        </div>
        
        <h1 className="text-5xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Smart Wardrobe
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Organize your closet, discover new outfit combinations, and get AI-powered style suggestions tailored to any occasion.
        </p>

        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Button size="lg" onClick={() => navigate("/auth")} className="text-lg px-8">
            Get Started
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
            Sign In
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16">
          <div className="bg-card rounded-lg p-6 shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Image className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Upload & Organize</h3>
            <p className="text-sm text-muted-foreground">
              Add photos of your clothes and organize them by type, season, and occasion
            </p>
          </div>

          <div className="bg-card rounded-lg p-6 shadow-sm">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-semibold mb-2">AI Outfit Suggestions</h3>
            <p className="text-sm text-muted-foreground">
              Get personalized outfit recommendations powered by Google Gemini AI
            </p>
          </div>

          <div className="bg-card rounded-lg p-6 shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shirt className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Save & Reuse</h3>
            <p className="text-sm text-muted-foreground">
              Save your favorite outfits and access them anytime for quick styling
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
