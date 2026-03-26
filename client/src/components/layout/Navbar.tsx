import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const NavLinks = ({ onClick }: { onClick?: () => void }) => {
    const isActive = (path: string) => location === path;
    
    return (
      <>
        <Link href="/sales-management"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/sales-management') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Sales Management
</Link>
        <Link href="/analysis"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/analysis') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Analysis
</Link>
        <Link href="/reporting"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/reporting') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Reporting
</Link>
        <Link href="/pricing"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/pricing') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Pricing
</Link>
        <Link href="/data-import"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/data-import') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Data Import
</Link>
        <Link href="/notifications"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/notifications') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Notifications
</Link>
        <Link href="/integrations"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/integrations') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  Integrations
</Link>
        <Link href="/ai-agents"  onClick={onClick} className={`text-sm font-medium transition-colors hover:text-primary ${isActive('/ai-agents') ? 'text-primary border-b-2 border-primary py-1' : 'text-muted-foreground'}`}>
  AI Agents
</Link>
      </>
    );
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="w-full px-4 md:px-6 lg:px-10 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary">
            SalesFiesta
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 h-full pt-1">
          <NavLinks />
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" >
  <Button variant="ghost" className="font-medium text-muted-foreground hover:text-primary hover:bg-transparent" data-testid="button-login">Log in</Button>
</Link>
          <Link href="/signup" >
  <Button className="bg-primary hover:bg-primary/90 text-white font-medium shadow-sm" data-testid="button-get-started">
                Get Started Free
              </Button>
</Link>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="flex flex-col gap-6 mt-8">
                <NavLinks onClick={() => setIsOpen(false)} />
                <div className="flex flex-col gap-3 mt-4">
                  <Link href="/login"  onClick={() =>
  setIsOpen(false)}>
                      <Button variant="outline" className="w-full" data-testid="button-mobile-login">Log in</Button>
</Link>
                  <Link href="/signup"  onClick={() =>
  setIsOpen(false)}>
                      <Button className="w-full bg-primary hover:bg-primary/90" data-testid="button-mobile-get-started">Get Started Free</Button>
</Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
