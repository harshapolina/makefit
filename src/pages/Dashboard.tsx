import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Sparkles, User as UserIcon, LogOut, Shirt as ShirtIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ClothingItem {
  id: string;
  image_url: string;
  clothing_type: string;
  color: string;
  season: string;
  occasion: string;
}

interface OutfitItem {
  id: string;
  outfit_image_url: string;
  occasion: string;
  created_at: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [filteredClothes, setFilteredClothes] = useState<ClothingItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [occasionFilter, setOccasionFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [savedOutfits, setSavedOutfits] = useState<OutfitItem[]>([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchClothes();
      fetchSaved();
    }
  }, [user]);

  // Auto-advance dashboard carousel
  useEffect(() => {
    const api: any = (window as any).__dashCarouselApi;
    if (!api) return;
    const id = setInterval(() => {
      try { api.scrollNext(); } catch { /* no-op */ }
    }, 3500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    filterClothes();
  }, [clothes, typeFilter, seasonFilter, occasionFilter]);

  const fetchClothes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clothes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch clothes",
      });
    } else {
      setClothes(data || []);
    }
    setLoading(false);
  };

  const fetchSaved = async () => {
    const { data } = await supabase
      .from("outfits")
      .select("id, outfit_image_url, occasion, created_at")
      .order("created_at", { ascending: false });
    setSavedOutfits(data || []);
  };

  const filterClothes = () => {
    // If there are no clothes, provide example items to demonstrate filters
    const source = clothes.length === 0 ? [
      { id: "ex-1", image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop", clothing_type: "shirt", color: "White", season: "summer", occasion: "casual" },
      { id: "ex-2", image_url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=800&auto=format&fit=crop", clothing_type: "pants", color: "Navy", season: "all", occasion: "work" },
      { id: "ex-5", image_url: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop", clothing_type: "dress", color: "Red", season: "summer", occasion: "party" },
      { id: "ex-6", image_url: "https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?q=80&w=800&auto=format&fit=crop", clothing_type: "accessory", color: "Gold", season: "all", occasion: "formal" },
    ] as ClothingItem[] : clothes;

    let filtered = [...source];

    if (typeFilter !== "all") {
      filtered = filtered.filter((item) => item.clothing_type === typeFilter);
    }
    if (seasonFilter !== "all") {
      filtered = filtered.filter((item) => item.season === seasonFilter);
    }
    if (occasionFilter !== "all") {
      filtered = filtered.filter((item) => item.occasion === occasionFilter);
    }

    setFilteredClothes(filtered);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <main className="container mx-auto px-4 py-8">
        {/* Primary Action */}
        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <Button onClick={() => navigate("/outfit-suggestions")} size="lg" className="px-8 py-7 text-lg shadow-lg hover:shadow-xl transition-[box-shadow,transform] hover:-translate-y-0.5 bg-gradient-to-r from-primary to-accent text-primary-foreground">
            <Sparkles className="w-5 h-5 mr-2" />
            Get AI Outfit Suggestions
          </Button>
        </div>

        {/* About Carousel */}
        <div className="mb-8">
          <Carousel
            className="relative"
            opts={{ loop: true }}
            setApi={(api) => {
              // store on window to avoid extra state; we'll still mount an effect below
              (window as any).__dashCarouselApi = api;
            }}
          >
            <CarouselContent>
              <CarouselItem>
                <Card className="overflow-hidden border shadow-[var(--shadow-card)]">
                  <div className="relative h-56 sm:h-64 md:h-72 lg:h-80 w-full">
                    <img
                      src="https://images.unsplash.com/photo-1517322048670-4f6b1dcd2a8e?q=80&w=1600&auto=format&fit=crop"
                      alt="Organize your wardrobe"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1520975922215-cf1bd9b30d96?q=80&w=1600&auto=format&fit=crop";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-primary-foreground">
                      <h3 className="text-xl font-semibold">Organize Effortlessly</h3>
                      <p className="text-sm opacity-90">Sort items by type, season, and occasion.</p>
                    </div>
                  </div>
                </Card>
              </CarouselItem>
              <CarouselItem>
                <Card className="overflow-hidden border shadow-[var(--shadow-card)]">
                  <div className="relative h-56 sm:h-64 md:h-72 lg:h-80 w-full">
                    <img
                      src="https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop"
                      alt="AI styling suggestions"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1600&auto=format&fit=crop";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-primary-foreground">
                      <h3 className="text-xl font-semibold">AI Styling</h3>
                      <p className="text-sm opacity-90">Get outfits matched to your filters.</p>
                    </div>
                  </div>
                </Card>
              </CarouselItem>
              <CarouselItem>
                <Card className="overflow-hidden border shadow-[var(--shadow-card)]">
                  <div className="relative h-56 sm:h-64 md:h-72 lg:h-80 w-full">
                    <img
                      src="https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=1600&auto=format&fit=crop"
                      alt="Save favorite outfits"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1600&auto=format&fit=crop";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-primary-foreground">
                      <h3 className="text-xl font-semibold">Save Favorites</h3>
                      <p className="text-sm opacity-90">Reuse your best looks for any event.</p>
                    </div>
                  </div>
                </Card>
              </CarouselItem>
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
          <h2 className="text-sm font-medium mb-3">Filter by:</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="shirt">Shirt</SelectItem>
                <SelectItem value="pants">Pants</SelectItem>
                <SelectItem value="dress">Dress</SelectItem>
                <SelectItem value="shoes">Shoes</SelectItem>
                <SelectItem value="jacket">Jacket</SelectItem>
                <SelectItem value="accessory">Accessory</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>

            <Select value={seasonFilter} onValueChange={setSeasonFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Season" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Seasons</SelectItem>
                <SelectItem value="spring">Spring</SelectItem>
                <SelectItem value="summer">Summer</SelectItem>
                <SelectItem value="fall">Fall</SelectItem>
                <SelectItem value="winter">Winter</SelectItem>
                <SelectItem value="all">All Year</SelectItem>
              </SelectContent>
            </Select>

            <Select value={occasionFilter} onValueChange={setOccasionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Occasion" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Occasions</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="party">Party</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="work">Work</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Clothing Grid */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading your wardrobe...</div>
        ) : filteredClothes.length === 0 ? (
          <div className="text-center py-12">
            <ShirtIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">
              {clothes.length === 0 ? "Your wardrobe is empty — showing examples so you can try filters." : "No items match your filters"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {filteredClothes.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-[4/5] bg-muted relative overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.clothing_type}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-2">
                  <h3 className="font-medium capitalize text-xs mb-1">{item.clothing_type}</h3>
                  <div className="flex flex-wrap gap-1 text-[10px] text-muted-foreground">
                    <span className="bg-secondary px-1.5 py-0.5 rounded">{item.color}</span>
                    <span className="bg-secondary px-1.5 py-0.5 rounded capitalize">{item.season}</span>
                    <span className="bg-secondary px-1.5 py-0.5 rounded capitalize">{item.occasion}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

      {/* Saved Outfits */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-3">Saved Outfits</h2>
        {savedOutfits.length === 0 ? (
          <div className="text-sm text-muted-foreground">No saved outfits yet.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {savedOutfits.map((o) => (
              <Card key={o.id} className="overflow-hidden">
                <div className="aspect-square bg-muted relative">
                  <img src={o.outfit_image_url} alt="Saved outfit" className="w-full h-full object-contain" />
                </div>
                <CardContent className="p-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm capitalize font-medium">{o.occasion}</p>
                    <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      </main>
    </div>
  );
};

export default Dashboard;
