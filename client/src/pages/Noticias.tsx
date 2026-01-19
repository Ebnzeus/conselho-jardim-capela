import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Calendar, ExternalLink, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProxiedImageUrl } from "@/lib/imageProxy";
import { useState, useMemo } from "react";

const isPDF = (url: string) => {
  if (!url) return false;
  return url.toLowerCase().endsWith('.pdf') || url.toLowerCase().includes('.pdf?');
};

export default function Noticias() {
  const { data: news, isLoading } = trpc.news.listUnified.useQuery();
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  // Group news by topic
  const newsByTopic = useMemo(() => {
    if (!news) return {};
    
    const grouped: Record<string, any[]> = {
      'Todas': news,
    };

    news.forEach((item: any) => {
      if (item.topicName) {
        if (!grouped[item.topicName]) {
          grouped[item.topicName] = [];
        }
        grouped[item.topicName].push(item);
      }
    });

    return grouped;
  }, [news]);

  const topicNames = useMemo(() => Object.keys(newsByTopic), [newsByTopic]);
  const [selectedTopicName, setSelectedTopicName] = useState('Todas');

  const filteredNews = newsByTopic[selectedTopicName] || [];

  if (isLoading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando notícias...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Notícias e Ações</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Acompanhe as últimas notícias e ações do Conselho Gestor Jardim Capela
          </p>

          {/* Topic filters */}
          {topicNames.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {topicNames.map((topicName) => {
                const count = newsByTopic[topicName]?.length || 0;
                const isActive = selectedTopicName === topicName;
                
                return (
                  <button
                    key={topicName}
                    onClick={() => setSelectedTopicName(topicName)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {topicName}
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      isActive
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-background text-foreground'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-6">
            {!filteredNews || filteredNews.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Nenhuma notícia encontrada</CardTitle>
                  <CardDescription>
                    Não há notícias disponíveis para este filtro.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              filteredNews.map((item: any) => (
                <Card key={`${item.type}-${item.id}`}>
                  {item.coverImage && (
                    isPDF(item.coverImage) ? (
                      <div className="bg-gray-50 border-b p-6 flex items-center gap-4">
                        <div className="bg-red-100 p-4 rounded-lg">
                          <FileText className="h-8 w-8 text-red-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">Documento PDF Anexado</p>
                          <p className="text-sm text-muted-foreground">Clique para visualizar ou baixar</p>
                        </div>
                        <Button asChild variant="default" className="gap-2">
                          <a href={item.coverImage} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4" />
                            Abrir PDF
                          </a>
                        </Button>
                      </div>
                    ) : (
                      <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                        <img
                          src={getProxiedImageUrl(item.coverImage)}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <CardTitle className="flex-1">
                        {item.sourceUrl ? (
                          <a 
                            href={item.sourceUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="hover:text-primary transition-colors hover:underline"
                          >
                            {item.title}
                          </a>
                        ) : item.externalLink ? (
                          <a 
                            href={item.externalLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="hover:text-primary transition-colors hover:underline"
                          >
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </CardTitle>
                      {item.type === 'aggregated' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 shrink-0">
                          Automática
                        </span>
                      )}
                      {item.type === 'manual' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 shrink-0">
                          Manual
                        </span>
                      )}
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(item.publishedAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                      {item.sourceName && (
                        <>
                          <span className="text-muted-foreground">•</span>
                          <span>{item.sourceName}</span>
                        </>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Show summary for aggregated news, content for manual news */}
                    {item.type === 'aggregated' && item.summary && (
                      <p className="text-foreground whitespace-pre-wrap">{item.summary}</p>
                    )}
                    {item.type === 'manual' && (
                      <>
                        {item.summary && (
                          <p className="text-muted-foreground mb-4 font-medium">{item.summary}</p>
                        )}
                        {item.content && (
                          <p className="text-foreground whitespace-pre-wrap">{item.content}</p>
                        )}
                      </>
                    )}
                    
                    {/* Galeria de imagens/documentos adicionais */}
                    {item.additionalImagesJson && (() => {
                      try {
                        const additionalImages = JSON.parse(item.additionalImagesJson);
                        if (additionalImages && additionalImages.length > 0) {
                          return (
                            <div className="mt-6 space-y-4">
                              <h4 className="font-semibold text-foreground">Anexos Adicionais</h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {additionalImages.map((url: string, index: number) => (
                                  isPDF(url) ? (
                                    <div key={index} className="bg-gray-50 border rounded-lg p-4 flex items-center gap-3">
                                      <div className="bg-red-100 p-3 rounded">
                                        <FileText className="h-6 w-6 text-red-600" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm text-foreground truncate">Documento {index + 1}.pdf</p>
                                        <p className="text-xs text-muted-foreground">Arquivo PDF</p>
                                      </div>
                                      <Button asChild size="sm" variant="outline">
                                        <a href={url} target="_blank" rel="noopener noreferrer">
                                          <Download className="h-4 w-4" />
                                        </a>
                                      </Button>
                                    </div>
                                  ) : (
                                    <div key={index} className="aspect-video w-full overflow-hidden rounded-lg border">
                                      <img
                                        src={getProxiedImageUrl(url)}
                                        alt={`Imagem adicional ${index + 1}`}
                                        className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                                        onClick={() => window.open(getProxiedImageUrl(url), '_blank')}
                                      />
                                    </div>
                                  )
                                ))}
                              </div>
                            </div>
                          );
                        }
                      } catch (e) {
                        console.error('Erro ao parsear imagens adicionais:', e);
                      }
                      return null;
                    })()}
                    
                    {(item.sourceUrl || item.externalLink) && (
                      <div className="mt-6 pt-6 border-t">
                        <Button asChild variant="outline" className="gap-2">
                          <a href={item.sourceUrl || item.externalLink} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            Ver notícia completa
                          </a>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
