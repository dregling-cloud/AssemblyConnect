import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border">
      <div className="container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg no-underline">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663483735342/ZygJTdhsmNFm7d6hLx27Sx/assemblyconnect-logo_d35f15c1.png"
            alt="AssemblyConnect"
            className="h-9 w-9 object-contain"
          />
          <span className="hidden sm:inline text-[#1a2e5a]">Assembly<span className="text-[#e8712b]">Connect</span></span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/search">
            <Button variant={location === "/search" ? "secondary" : "ghost"} size="sm">Browse Shows</Button>
          </Link>
          <Link href={isAuthenticated && user?.role !== "admin" ? "/faq/performers" : "/faq/schools"}>
            <Button variant={location.startsWith("/faq") ? "secondary" : "ghost"} size="sm">FAQ</Button>
          </Link>
          {isAuthenticated && (
            <Link href="/dashboard">
              <Button variant={location.startsWith("/dashboard") ? "secondary" : "ghost"} size="sm">Dashboard</Button>
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin">
              <Button variant={location.startsWith("/admin") ? "secondary" : "ghost"} size="sm">Admin</Button>
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={logout}>Sign Out</Button>
            </div>
          ) : (
            <Link href="/register">
              <Button variant="outline" size="sm" className={location === "/register" ? "border-primary text-primary" : ""}>
                Become a Performer
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 pb-4 pt-2 space-y-2">
          <Link href="/search" onClick={() => setMobileOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">Browse Shows</Button>
          </Link>
          <Link href={isAuthenticated && user?.role !== "admin" ? "/faq/performers" : "/faq/schools"} onClick={() => setMobileOpen(false)}>
            <Button variant="ghost" className="w-full justify-start">FAQ</Button>
          </Link>
          {isAuthenticated && (
            <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">Dashboard</Button>
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">Admin</Button>
            </Link>
          )}
          {isAuthenticated ? (
            <Button variant="outline" className="w-full" onClick={() => { logout(); setMobileOpen(false); }}>Sign Out</Button>
          ) : (
            <Link href="/register" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full">Become a Performer</Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
