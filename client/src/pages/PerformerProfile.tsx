import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StarRating from "@/components/StarRating";
import ReviewSection from "@/components/ReviewSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { useRoute, Link } from "wouter";
import {
  Loader2, Globe, Calendar, Clock, GraduationCap,
  ArrowLeft, Music, ImageIcon, Star, Users
} from "lucide-react";

export default function PerformerProfile() {
  // Performer profiles are not publicly visible
  // Schools should only see shows, not performer details
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
          <p className="text-muted-foreground mb-4">Performer profiles are not publicly visible. Browse shows instead.</p>
          <Link href="/search">
            <Button><ArrowLeft className="h-4 w-4 mr-2" /> Browse Shows</Button>
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );


}
