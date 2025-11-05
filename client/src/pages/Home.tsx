import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Users, FileText, Image, Scale } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const features = [
    {
      icon: FileText,
      title: "Notícias e Ações",
      description: "Acompanhe todas as ações e iniciativas do Conselho Gestor",
      href: "/noticias",
    },
    {
      icon: Scale,
      title: "Legislação",
      description: "Conheça as leis, normas e direitos dos moradores",
      href: "/legislacao",
    },
    {
      icon: Image,
      title: "Galeria de Mídia",
      description: "Veja fotos e vídeos dos eventos e melhorias do bairro",
      href: "/galeria",
    },
    {
      icon: Users,
      title: "Cadastro de Moradores",
      description: "Cadastre-se para receber informações e participar das decisões",
      href: "/cadastro",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-primary/5 to-background py-20 md:py-32">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Bem-vindo ao Conselho Gestor Jardim Capela
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Trabalhando juntos pelo desenvolvimento e bem-estar da nossa comunidade. 
              Transparência, participação e compromisso com o bairro.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/noticias">
                <Button size="lg" className="w-full sm:w-auto">
                  Ver Notícias
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/cadastro">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Cadastre-se
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Como Participar
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Conheça as formas de acompanhar e participar das ações do Conselho Gestor
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} href={feature.href}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" className="w-full justify-between">
                        Acessar
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-16 md:py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Faça Parte da Nossa Comunidade
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Cadastre-se para receber atualizações sobre as ações do Conselho e participar 
              das decisões que impactam nosso bairro.
            </p>
            <Link href="/cadastro">
              <Button size="lg" variant="secondary">
                Cadastrar Agora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
