import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ExternalLink, Trash2, Heart, GraduationCap, Bus, FileText, Package } from "lucide-react";

const CATEGORIES = [
  { value: "todos", label: "Todos", icon: Package },
  { value: "coleta_lixo", label: "Coleta de Lixo", icon: Trash2 },
  { value: "saude", label: "Saúde", icon: Heart },
  { value: "educacao", label: "Educação", icon: GraduationCap },
  { value: "transporte", label: "Transporte", icon: Bus },
  { value: "documentos", label: "Documentos", icon: FileText },
  { value: "outros", label: "Outros", icon: Package },
];

export default function LinksUteis() {
  const [selectedCategory, setSelectedCategory] = useState("todos");
  const { data: allLinks } = trpc.usefulLinks.listAll.useQuery();

  const filteredLinks = selectedCategory === "todos" 
    ? allLinks 
    : allLinks?.filter((link: any) => link.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    const cat = CATEGORIES.find(c => c.value === category);
    return cat ? cat.icon : Package;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fade-in">
              Links Úteis
            </h1>
            <p className="text-xl text-green-100 animate-fade-in-up">
              Acesse serviços da Prefeitura e recursos importantes para os moradores
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-7 mb-8">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <TabsTrigger key={cat.value} value={cat.value} className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{cat.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {CATEGORIES.map((cat) => (
            <TabsContent key={cat.value} value={cat.value}>
              {!filteredLinks || filteredLinks.length === 0 ? (
                <Card>
                  <CardContent className="py-12">
                    <div className="text-center text-muted-foreground">
                      <ExternalLink className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>Nenhum link disponível nesta categoria</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLinks.map((link: any) => {
                    const Icon = getCategoryIcon(link.category);
                    return (
                      <Card 
                        key={link.id} 
                        className="hover:shadow-lg transition-all duration-300 animate-fade-in-up"
                      >
                        <CardHeader>
                          <div className="flex items-start gap-3">
                            <div className="bg-green-100 p-3 rounded-lg">
                              <Icon className="h-6 w-6 text-green-600" />
                            </div>
                            <div className="flex-1">
                              <CardTitle className="text-lg">{link.title}</CardTitle>
                              <CardDescription className="mt-1">
                                {CATEGORIES.find(c => c.value === link.category)?.label}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        {link.description && (
                          <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                              {link.description}
                            </p>
                            <Button 
                              asChild 
                              className="w-full"
                              variant="default"
                            >
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2"
                              >
                                Acessar Serviço
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          </CardContent>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
