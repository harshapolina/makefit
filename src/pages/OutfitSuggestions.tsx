import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Sparkles, Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const OutfitSuggestions = () => {
  const [occasion, setOccasion] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedOutfit, setGeneratedOutfit] = useState<string>("");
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

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("generate-outfit", {
        body: { occasion },
      });

      if (error) throw error;

      if (data.imageUrl) {
        setGeneratedOutfit(data.imageUrl);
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

        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="space-y-4">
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

                <Button onClick={handleGenerateOutfit} disabled={loading} className="w-full" size="lg">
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
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Your AI-Generated Outfit</h2>
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted">
                    <img
                      src={generatedOutfit}
                      alt="Generated outfit"
                      className="w-full h-full object-contain"
                    />
                  </div>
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
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutfitSuggestions;
