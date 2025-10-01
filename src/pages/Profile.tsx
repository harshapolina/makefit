import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Trash2, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Outfit {
  id: string;
  outfit_image_url: string;
  occasion: string;
  created_at: string;
}

interface ClothingItem {
  id: string;
  image_url: string;
  clothing_type: string;
  color: string;
}

const Profile = () => {
  const [user, setUser] = useState<User | null>(null);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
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
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    
    const [outfitsResponse, clothesResponse] = await Promise.all([
      supabase.from("outfits").select("*").order("created_at", { ascending: false }),
      supabase.from("clothes").select("*").order("created_at", { ascending: false }),
    ]);

    if (outfitsResponse.data) setOutfits(outfitsResponse.data);
    if (clothesResponse.data) setClothes(clothesResponse.data);
    
    setLoading(false);
  };

  const handleDeleteOutfit = async (id: string) => {
    const { error } = await supabase.from("outfits").delete().eq("id", id);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete outfit",
      });
    } else {
      setOutfits(outfits.filter((outfit) => outfit.id !== id));
      toast({
        title: "Deleted",
        description: "Outfit removed from your profile",
      });
    }
  };

  const handleDeleteClothing = async (id: string) => {
    const { error } = await supabase.from("clothes").delete().eq("id", id);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete clothing item",
      });
    } else {
      setClothes(clothes.filter((item) => item.id !== id));
      toast({
        title: "Deleted",
        description: "Clothing item removed",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* User Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-4 h-4" />
              <span>{user?.email}</span>
            </div>
          </CardContent>
        </Card>

        {/* Saved Outfits */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Saved Outfits</h2>
          {loading ? (
            <div className="text-muted-foreground">Loading...</div>
          ) : outfits.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No saved outfits yet
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {outfits.map((outfit) => (
                <Card key={outfit.id} className="overflow-hidden">
                  <div className="aspect-square bg-muted relative">
                    <img
                      src={outfit.outfit_image_url}
                      alt="Saved outfit"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium capitalize">{outfit.occasion}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(outfit.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Outfit</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this outfit? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteOutfit(outfit.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* All Clothes */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Your Wardrobe</h2>
          {loading ? (
            <div className="text-muted-foreground">Loading...</div>
          ) : clothes.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                No clothing items yet
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {clothes.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <div className="aspect-square bg-muted relative">
                    <img
                      src={item.image_url}
                      alt={item.clothing_type}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium capitalize text-sm">{item.clothing_type}</p>
                        <p className="text-xs text-muted-foreground">{item.color}</p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Item</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this clothing item?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteClothing(item.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
