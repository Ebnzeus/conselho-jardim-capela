import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Users, Heart, Youtube } from "lucide-react";

export default function Sobre() {
  const values = [
    {
      icon: Target,
      title: "Missão",
      description: "Promover o desenvolvimento sustentável e a qualidade de vida dos moradores do Jardim Capela através de ações participativas e transparentes.",
    },
    {
      icon: Users,
      title: "Participação",
      description: "Incentivar a participação ativa da comunidade nas decisões que afetam o bairro, garantindo que todas as vozes sejam ouvidas.",
    },
    {
      icon: Heart,
      title: "Compromisso",
      description: "Trabalhar com dedicação e transparência para atender às necessidades da comunidade e melhorar continuamente nosso bairro.",
    },
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Sobre o Conselho</h1>
          <p className="text-lg text-muted-foreground mb-12">
            Conheça mais sobre o Conselho Gestor Jardim Capela
          </p>

          <div className="prose prose-lg max-w-none mb-12">
            <Card>
              <CardHeader>
                <CardTitle>Quem Somos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  O Conselho Gestor Jardim Capela é uma organização comunitária formada por moradores 
                  comprometidos com o desenvolvimento e bem-estar do bairro. Atuamos como ponte entre 
                  a comunidade e o poder público, buscando soluções para os desafios locais e promovendo 
                  melhorias contínuas na qualidade de vida dos moradores.
                </p>
                <p className="text-muted-foreground">
                  Nossa atuação é pautada pela transparência, participação democrática e compromisso 
                  com o interesse coletivo. Trabalhamos em diversas frentes, desde infraestrutura e 
                  segurança até cultura e meio ambiente, sempre priorizando as necessidades e anseios 
                  da comunidade.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <Card key={value.title}>
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle>{value.title}</CardTitle>
                    <CardDescription>{value.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>

          {/* Seção de Redes Sociais */}
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Youtube className="h-6 w-6 text-red-600" />
                Acompanhe Nosso Canal no YouTube
              </CardTitle>
              <CardDescription>
                Fique por dentro de todas as ações, reuniões e conquistas do Conselho Gestor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                asChild 
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <a 
                  href="https://youtube.com/@conselhogestorjardimcapela" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <Youtube className="h-5 w-5" />
                  Inscreva-se no Canal
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
