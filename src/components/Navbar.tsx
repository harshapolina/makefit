import { NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shirt, User, LogOut, LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { logAuthEventToSheets } from "@/integrations/sheets";
import { useEffect, useState } from "react";

const Navbar = () => {
  const navigate = useNavigate();
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setIsAuthed(!!session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setIsAuthed(!!session));
    return () => subscription.unsubscribe();
  }, []);

  return (
    <nav className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2"
        >
          <span className="w-9 h-9 rounded-full bg-primary inline-flex items-center justify-center shadow-sm">
            <Shirt className="w-4 h-4 text-primary-foreground" />
          </span>
          <span className="font-semibold">Smart Wardrobe</span>
        </button>
        <div className="hidden sm:flex items-center gap-1">
          <NavLink to="/dashboard" className={({ isActive }) => `px-3 py-2 rounded-md text-sm ${isActive ? "bg-secondary" : "hover:bg-secondary/60"}`}>
            Dashboard
          </NavLink>
          <NavLink to="/outfit-suggestions" className={({ isActive }) => `px-3 py-2 rounded-md text-sm ${isActive ? "bg-secondary" : "hover:bg-secondary/60"}`}>
            AI Suggestions
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `px-3 py-2 rounded-md ${isActive ? "bg-secondary" : "hover:bg-secondary/60"}`} aria-label="Profile">
            <User className="w-5 h-5" />
          </NavLink>
        </div>
        <div className="flex items-center gap-2">
          {!isAuthed ? (
            <Button size="sm" variant="outline" onClick={() => navigate("/auth")}> 
              <LogIn className="w-4 h-4 mr-1" /> Sign In
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={async () => {
              try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user?.email) {
                  void logAuthEventToSheets({ event: "logout", email: user.email, userId: user.id });
                }
              } catch (_) {}
              await supabase.auth.signOut();
              navigate("/auth");
            }}>
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


