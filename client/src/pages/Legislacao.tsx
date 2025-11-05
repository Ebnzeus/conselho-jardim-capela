import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, ExternalLink, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";

const categoryLabels: Record<string, string> = {
  lei_municipal: "Leis Municipais",
  diario_oficial: "Diário Oficial",
  ldo: "LDO - Lei de Diretrizes Orçamentárias",
  loa: "LOA - Lei Orçamentária Anual",
  conselho_gestor: "Legislação sobre Conselhos Gestores",
  direitos_moradores: "Direitos dos Moradores",
  obrigacoes_prefeitura: "Obrigações da Prefeitura",
  outras: "Outras Normas",
};

const categoryDescriptions: Record<string, string> = {
  lei_municipal: "Leis municipais de São Paulo que impactam o Jardim Capela e seus moradores",
  diario_oficial: "Publicações oficiais no Diário Oficial do Município relacionadas ao bairro",
  ldo: "Lei de Diretrizes Orçamentárias - planejamento das ações e prioridades do município",
  loa: "Lei Orçamentária Anual - orçamento detalhado do município para o ano",
  conselho_gestor: "Legislação específica sobre a atuação e direitos dos Conselhos Gestores",
  direitos_moradores: "Normas que garantem os direitos dos moradores e da comunidade",
  obrigacoes_prefeitura: "Obrigações da Prefeitura e empresas contratadas/terceirizadas",
  outras: "Outras normas e documentos relevantes para a comunidade",
};

export default function Legislacao() {
  const { data: allLegislation, isLoading } = trpc.legislation.listPublished.useQuery();

  const groupedByCategory = allLegislation?.reduce((acc: Record<string, typeof allLegislation>, item: any) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof allLegislation>);

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Data não informada";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Legislação e Normas
            </h1>
            <p className="text-lg md:text-xl text-green-50">
              Conheça as leis, normas e documentos oficiais que amparam os moradores do Jardim Capela
              e regulamentam a atuação do Conselho Gestor e da Prefeitura
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando legislação...</p>
            </div>
          ) : !allLegislation || allLegislation.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Nenhum documento legal cadastrado ainda.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 mb-8">
                <TabsTrigger value="all">Todos</TabsTrigger>
                <TabsTrigger value="lei_municipal">Leis Municipais</TabsTrigger>
                <TabsTrigger value="diario_oficial">Diário Oficial</TabsTrigger>
                <TabsTrigger value="ldo_loa">LDO/LOA</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-8">
                {Object.entries(groupedByCategory || {}).map(([category, items]) => (
                  <div key={category}>
                    <div className="mb-4">
                      <h2 className="text-2xl font-bold text-foreground mb-2">
                        {categoryLabels[category]}
                      </h2>
                      <p className="text-muted-foreground">
                        {categoryDescriptions[category]}
                      </p>
                    </div>
                    <div className="grid gap-4">
                      {(items as any[]).map((item: any) => (
                        <Card key={item.id} className="hover:shadow-md transition-shadow">
                          <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <CardTitle className="text-lg mb-2">{item.title}</CardTitle>
                                {item.referenceNumber && (
                                  <Badge variant="outline" className="mb-2">
                                    {item.referenceNumber}
                                  </Badge>
                                )}
                                {item.description && (
                                  <CardDescription>{item.description}</CardDescription>
                                )}
                              </div>
                              <div className="flex gap-2">
                                {item.documentUrl && (
                                  <a href={item.documentUrl} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" size="sm">
                                      <FileText className="h-4 w-4 mr-2" />
                                      Ver PDF
                                    </Button>
                                  </a>
                                )}
                                {item.externalLink && (
                                  <a href={item.externalLink} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" size="sm">
                                      <ExternalLink className="h-4 w-4 mr-2" />
                                      Link Oficial
                                    </Button>
                                  </a>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          {item.publishDate && (
                            <CardContent>
                              <div className="flex items-center text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4 mr-2" />
                                Publicado em: {formatDate(item.publishDate)}
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="lei_municipal" className="space-y-4">
                {groupedByCategory?.lei_municipal?.map((item: any) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{item.title}</CardTitle>
                          {item.referenceNumber && (
                            <Badge variant="outline" className="mb-2">
                              {item.referenceNumber}
                            </Badge>
                          )}
                          {item.description && (
                            <CardDescription>{item.description}</CardDescription>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {item.documentUrl && (
                            <a href={item.documentUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 mr-2" />
                                Ver PDF
                              </Button>
                            </a>
                          )}
                          {item.externalLink && (
                            <a href={item.externalLink} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Link Oficial
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {item.publishDate && (
                      <CardContent>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          Publicado em: {formatDate(item.publishDate)}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                )) || (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      Nenhuma lei municipal cadastrada.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="diario_oficial" className="space-y-4">
                {groupedByCategory?.diario_oficial?.map((item: any) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{item.title}</CardTitle>
                          {item.referenceNumber && (
                            <Badge variant="outline" className="mb-2">
                              {item.referenceNumber}
                            </Badge>
                          )}
                          {item.description && (
                            <CardDescription>{item.description}</CardDescription>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {item.documentUrl && (
                            <a href={item.documentUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 mr-2" />
                                Ver PDF
                              </Button>
                            </a>
                          )}
                          {item.externalLink && (
                            <a href={item.externalLink} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Link Oficial
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {item.publishDate && (
                      <CardContent>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          Publicado em: {formatDate(item.publishDate)}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                )) || (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      Nenhuma publicação do Diário Oficial cadastrada.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="ldo_loa" className="space-y-4">
                {[...(groupedByCategory?.ldo || []), ...(groupedByCategory?.loa || [])].map((item: any) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{item.title}</CardTitle>
                          {item.referenceNumber && (
                            <Badge variant="outline" className="mb-2">
                              {item.referenceNumber}
                            </Badge>
                          )}
                          {item.description && (
                            <CardDescription>{item.description}</CardDescription>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {item.documentUrl && (
                            <a href={item.documentUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 mr-2" />
                                Ver PDF
                              </Button>
                            </a>
                          )}
                          {item.externalLink && (
                            <a href={item.externalLink} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Link Oficial
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    {item.publishDate && (
                      <CardContent>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          Publicado em: {formatDate(item.publishDate)}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                )) || (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      Nenhum documento LDO/LOA cadastrado.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
