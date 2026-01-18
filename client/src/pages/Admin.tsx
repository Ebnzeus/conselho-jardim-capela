import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { FileText, Image, Users, Plus, Settings, Calendar, AlertCircle, Video, ExternalLink, Rss } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";

export default function Admin() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const adminSections = [
    {
      icon: FileText,
      title: "Gerenciar Notícias",
      description: "Criar, editar e publicar notícias e ações do Conselho",
      href: "/admin/noticias",
      color: "bg-blue-500",
    },
    {
      icon: Rss,
      title: "Notícias Agregadas",
      description: "Agregar notícias de múltiplas fontes e aprovar publicação",
      href: "/admin/noticias-agregadas",
      color: "bg-emerald-500",
    },
    {
      icon: Calendar,
      title: "Gerenciar Eventos",
      description: "Adicionar e gerenciar eventos e reuniões do Conselho",
      href: "/admin/eventos",
      color: "bg-teal-500",
    },
    {
      icon: AlertCircle,
      title: "Gerenciar Avisos",
      description: "Criar avisos importantes para os moradores",
      href: "/admin/avisos",
      color: "bg-orange-500",
    },
    {
      icon: FileText,
      title: "Gerenciar Legislação",
      description: "Adicionar leis, normas e documentos oficiais",
      href: "/admin/legislacao",
      color: "bg-indigo-500",
    },
    {
      icon: Image,
      title: "Gerenciar Álbuns de Fotos",
      description: "Criar álbuns e fazer upload múltiplo de fotos",
      href: "/admin/albums",
      color: "bg-purple-500",
    },
    {
      icon: Video,
      title: "Gerenciar Vídeos",
      description: "Adicionar vídeos do YouTube à galeria",
      href: "/admin/videos",
      color: "bg-red-500",
    },
    {
      icon: ExternalLink,
      title: "Links Úteis",
      description: "Serviços da Prefeitura e recursos para moradores",
      href: "/admin/links-uteis",
      color: "bg-cyan-500",
    },
    {
      icon: Users,
      title: "Moradores Cadastrados",
      description: "Visualizar lista de moradores cadastrados",
      href: "/admin/moradores",
      color: "bg-green-500",
    },
    {
      icon: Settings,
      title: "Configurações",
      description: "Configurar redes sociais e informações de contato",
      href: "/admin/configuracoes",
      color: "bg-gray-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Painel Administrativo</h1>
            <p className="text-lg text-muted-foreground">
              Bem-vindo, {user?.name || "Administrador"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminSections.map((section) => {
              const Icon = section.icon;
              return (
                <Link key={section.title} href={section.href}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className={`w-12 h-12 ${section.color} rounded-lg flex items-center justify-center mb-4`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <CardTitle>{section.title}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" className="w-full justify-between">
                        Acessar
                        <Plus className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Use o painel para gerenciar o conteúdo do site do Conselho</p>
              <p>• Todas as ações são registradas e podem ser auditadas</p>
              <p>• Mantenha as informações sempre atualizadas para a comunidade</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
