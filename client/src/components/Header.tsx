import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, LogIn, UserCog } from "lucide-react";
import { useState } from "react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, loading } = useAuth();

  const navigation = [
    { name: "Início", href: "/" },
    { name: "Notícias", href: "/noticias" },
    { name: "Notícias Agregadas", href: "/noticias-agregadas" },
    { name: "Legislação", href: "/legislacao" },
    { name: "Galeria", href: "/galeria" },
    { name: "Links Úteis", href: "/links-uteis" },
    { name: "Cadastro", href: "/cadastro" },
    { name: "Sobre", href: "/sobre" },
    { name: "Contato", href: "/contato" },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              {APP_LOGO && (
                <img src={APP_LOGO} alt={APP_TITLE} className="h-10 w-10 object-contain" />
              )}
              <span className="text-xl font-bold text-primary">{APP_TITLE}</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} className="text-sm font-medium text-gray-700 hover:text-primary transition-colors">
                {item.name}
              </Link>
            ))}
            
            {/* Botão Admin/Login */}
            <div className="ml-2">
              {loading ? (
                <div className="w-20 h-9 animate-pulse bg-gray-200 rounded-md"></div>
              ) : isAuthenticated ? (
                <Link href="/admin">
                  <Button variant="default" size="sm" className="gap-2">
                    <UserCog className="h-4 w-4" />
                    Admin
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button variant="outline" size="sm" className="gap-2">
                    <LogIn className="h-4 w-4" />
                    Entrar
                  </Button>
                </a>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              {navigation.map((item) => (
                <Link key={item.name} href={item.href}>
                  <a
                    className="text-base font-medium text-gray-700 hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </a>
                </Link>
              ))}
              
              {/* Botão Admin/Login Mobile */}
              <div className="pt-4 border-t">
                {loading ? (
                  <div className="w-full h-10 animate-pulse bg-gray-200 rounded-md"></div>
                ) : isAuthenticated ? (
                  <Link href="/admin">
                    <Button variant="default" size="sm" className="w-full gap-2" onClick={() => setMobileMenuOpen(false)}>
                      <UserCog className="h-4 w-4" />
                      Painel Admin
                    </Button>
                  </Link>
                ) : (
                  <a href={getLoginUrl()}>
                    <Button variant="outline" size="sm" className="w-full gap-2">
                      <LogIn className="h-4 w-4" />
                      Entrar como Gestor
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
