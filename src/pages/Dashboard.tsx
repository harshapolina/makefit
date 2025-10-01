import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [filteredClothes, setFilteredClothes] = useState<ClothingItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [occasionFilter, setOccasionFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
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
    }
  }, [user]);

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

  const filterClothes = () => {
    let filtered = [...clothes];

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
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <ShirtIcon className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-semibold">Smart Wardrobe</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
              <UserIcon className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-8">
          <Button onClick={() => navigate("/add-clothing")} size="lg" className="flex-1 sm:flex-none">
            <Plus className="w-5 h-5 mr-2" />
            Add Clothing
          </Button>
          <Button onClick={() => navigate("/outfit-suggestions")} variant="secondary" size="lg" className="flex-1 sm:flex-none">
            <Sparkles className="w-5 h-5 mr-2" />
            Get Outfit Suggestion
          </Button>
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
              {clothes.length === 0 ? "Your wardrobe is empty" : "No items match your filters"}
            </p>
            {clothes.length === 0 && (
              <Button onClick={() => navigate("/add-clothing")}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Item
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredClothes.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-square bg-muted relative overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.clothing_type}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium capitalize text-sm mb-1">{item.clothing_type}</h3>
                  <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                    <span className="bg-secondary px-2 py-0.5 rounded">{item.color}</span>
                    <span className="bg-secondary px-2 py-0.5 rounded capitalize">{item.season}</span>
                    <span className="bg-secondary px-2 py-0.5 rounded capitalize">{item.occasion}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
