import { getLoginUrl } from "@/const";

export default function Footer() {
  return (
    <footer className="bg-secondary/60 border-t mt-auto">
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663483735342/ZygJTdhsmNFm7d6hLx27Sx/assemblyconnect-logo_d35f15c1.png"
                alt="AssemblyConnect"
                className="h-7 w-7 object-contain"
              />
              <span className="text-[#1a2e5a]">Assembly<span className="text-[#e8712b]">Connect</span></span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Connecting schools with great performers. Find the right show for your students today.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">For Schools</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/search" className="text-foreground/80 hover:text-primary transition-colors">Browse Shows</a></li>
              <li><a href="/search?grade=k-5" className="text-foreground/80 hover:text-primary transition-colors">Elementary Programs</a></li>
              <li><a href="/search?grade=middle" className="text-foreground/80 hover:text-primary transition-colors">Middle School Programs</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">For Performers</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/performer-dashboard" className="text-foreground/80 hover:text-primary transition-colors">Performer Dashboard</a></li>
              <li><a href="/register" className="text-foreground/80 hover:text-primary transition-colors">Become a Performer</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Admin</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/admin-signin" className="text-foreground/80 hover:text-primary transition-colors">Admin Sign In</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground">
          <div>&copy; {new Date().getFullYear()} AssemblyConnect. All rights reserved.</div>
          <div className="flex gap-4 mt-4 md:mt-0 flex-wrap justify-center md:justify-end">
            <a href="/blog" className="text-primary hover:underline">Blog</a>
            <a href="/contact" className="text-primary hover:underline">Contact</a>
            <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a>
            <a href="/terms" className="text-primary hover:underline">Terms of Service</a>
            <a href="/sitemap" className="text-primary hover:underline">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
