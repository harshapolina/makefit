import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Sparkles, Loader2, Save, Heart, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const OutfitSuggestions = () => {
  const [occasion, setOccasion] = useState("");
  const [loading, setLoading] = useState(false);
  const [gender, setGender] = useState<string>("");
  const [generatedOutfit, setGeneratedOutfit] = useState<string>("");
  const [tip, setTip] = useState<string>("");
  const [palette, setPalette] = useState<{ name: string; hex: string }[]>([]);
  const [history, setHistory] = useState<{ image: string; occasion: string; gender: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("outfit_history") || "[]");
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("outfit_favorites") || "[]");
    } catch {
      return [];
    }
  });
  const [savingOutfit, setSavingOutfit] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleGenerateOutfit = async () => {
    if (!occasion) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select an occasion",
      });
      return;
    }
    if (!gender) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select Men or Women",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("generate-outfit", {
        body: { occasion, gender },
      });

      if (error) throw error;

      if (data.imageUrl) {
        setGeneratedOutfit(data.imageUrl);
        setTip(data.tip || "");
        setPalette(Array.isArray(data.palette) ? data.palette : []);
        setHistory((h) => {
          const next = [{ image: data.imageUrl, occasion, gender }, ...h].slice(0, 10);
          try { localStorage.setItem("outfit_history", JSON.stringify(next)); } catch {}
          return next;
        });
        toast({
          title: "Success!",
          description: "Your outfit has been generated",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to generate outfit",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOutfit = async () => {
    if (!generatedOutfit) return;

    setSavingOutfit(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      const { error } = await supabase.from("outfits").insert([{
        user_id: user.id,
        outfit_image_url: generatedOutfit,
        clothes_ids: [],
        occasion: occasion as "casual" | "formal" | "party" | "sports" | "work",
      }]);

      if (error) throw error;

      toast({
        title: "Saved!",
        description: "Outfit saved to your profile",
      });

      navigate("/profile");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setSavingOutfit(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="max-w-5xl mx-auto">
          <Card className="mb-6 border-2">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <h2 className="text-2xl font-semibold">AI Outfit Suggestions</h2>
                <div className="space-y-2">
                  <Label htmlFor="gender">Select Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Choose Men or Women" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="men">Men</SelectItem>
                      <SelectItem value="women">Women</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occasion">Select Occasion</Label>
                  <Select value={occasion} onValueChange={setOccasion}>
                    <SelectTrigger id="occasion">
                      <SelectValue placeholder="Choose occasion" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="party">Party</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="work">Work</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleGenerateOutfit} disabled={loading} className="w-full shadow-md hover:shadow-lg transition-[box-shadow,transform] hover:-translate-y-0.5" size="lg">
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating Your Perfect Outfit...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Outfit with AI
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {generatedOutfit && (
            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Your AI-Generated Outfit</h2>
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted shadow-[var(--shadow-card)]">
                    <img
                      src={generatedOutfit}
                      alt="Generated outfit"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {tip && (
                    <p className="text-sm text-muted-foreground">{tip}</p>
                  )}
                  {palette.length > 0 && (
                    <div className="flex items-center gap-3 flex-wrap">
                      {palette.map((p) => (
                        <div key={p.hex} className="flex items-center gap-2">
                          <span className="inline-block h-5 w-5 rounded-full border" style={{ backgroundColor: p.hex }} />
                          <span className="text-xs text-muted-foreground">{p.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={handleSaveOutfit} disabled={savingOutfit} className="w-full" variant="secondary">
                      {savingOutfit ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save to Profile
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant={favorites.includes(generatedOutfit) ? "default" : "outline"}
                      onClick={() => {
                        setFavorites((prev) => {
                          const exists = prev.includes(generatedOutfit);
                          const next = exists ? prev.filter((u) => u !== generatedOutfit) : [generatedOutfit, ...prev].slice(0, 30);
                          try { localStorage.setItem("outfit_favorites", JSON.stringify(next)); } catch {}
                          return next;
                        });
                      }}
                    >
                      <Heart className="w-4 h-4 mr-2" /> {favorites.includes(generatedOutfit) ? "Favorited" : "Favorite"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Button onClick={handleGenerateOutfit} disabled={loading} className="w-full" variant="outline">
                      <Loader2 className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : "hidden"}`} />
                      {loading ? "Generating..." : "Generate Again"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (!generatedOutfit) return;
                        const shareText = `Check out this outfit: ${generatedOutfit}`;
                        const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
                        window.open(url, "_blank");
                      }}
                    >
                      <Share2 className="w-4 h-4 mr-2" /> Share
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Recent Suggestions</h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {history.map((h, idx) => (
                  <div key={idx} className="rounded-md overflow-hidden bg-muted">
                    <img src={h.image} alt={`history-${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Favorites */}
          {favorites.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Favorites</h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {favorites.map((url) => (
                  <div key={url} className="group relative rounded-md overflow-hidden bg-muted">
                    <img src={url} alt="favorite" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setFavorites((prev) => {
                          const next = prev.filter((u) => u !== url);
                          try { localStorage.setItem("outfit_favorites", JSON.stringify(next)); } catch {}
                          return next;
                        });
                      }}
                      className="absolute top-2 right-2 rounded-md bg-black/50 text-white px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutfitSuggestions;
