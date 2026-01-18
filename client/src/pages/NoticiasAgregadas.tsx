import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ExternalLink, Calendar, User, Star, Newspaper } from "lucide-react";
import { useState } from "react";

export default function NoticiasAgregadas() {
  const { data: topics } = trpc.newsTopics.listActive.useQuery();
  const { data: featuredNews } = trpc.aggregatedNews.listFeatured.useQuery({ limit: 3 });
  const { data: allNews, isLoading } = trpc.aggregatedNews.listApproved.useQuery();
  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

  const { data: topicNews } = trpc.aggregatedNews.listByTopic.useQuery(
    { topicId: selectedTopic! },
    { enabled: selectedTopic !== null }
  );

  const displayNews = selectedTopic ? topicNews : allNews;

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Notícias sobre o Jardim Capela
            </h1>
            <p className="text-lg text-muted-foreground">
              Acompanhe as últimas notícias sobre o bairro, região e ações do Conselho Gestor agregadas automaticamente de múltiplas fontes
            </p>
          </div>

          {/* Notícias em Destaque */}
          {featuredNews && featuredNews.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-2 mb-6">
                <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                <h2 className="text-2xl font-bold">Notícias em Destaque</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredNews.map((news: any) => (
                  <Card key={news.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    {news.imageUrl && (
                      <div className="aspect-video bg-gray-200">
                        <img
                          src={news.imageUrl}
                          alt={news.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{news.sourceName}</Badge>
                        <Badge variant="outline" className="text-xs">
                          Relevância: {news.relevanceScore}%
                        </Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{news.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                        {news.summary}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {news.publishedAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(news.publishedAt).toLocaleDateString("pt-BR")}
                            </div>
                          )}
                          {news.author && (
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {news.author}
                            </div>
                          )}
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Filtro por Temas */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="all" onClick={() => setSelectedTopic(null)}>
                Todas
              </TabsTrigger>
              {topics?.map((topic: any) => (
                <TabsTrigger
                  key={topic.id}
                  value={topic.id.toString()}
                  onClick={() => setSelectedTopic(topic.id)}
                >
                  {topic.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedTopic?.toString() || "all"}>
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando notícias...</p>
                </div>
              ) : !displayNews || displayNews.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Newspaper className="h-6 w-6" />
                      Nenhuma notícia encontrada
                    </CardTitle>
                    <CardDescription>
                      Ainda não há notícias agregadas para este tema. O sistema busca automaticamente novas notícias periodicamente.
                    </CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="space-y-6">
                  {displayNews.map((news: any) => (
                    <Card key={news.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="secondary">{news.sourceName}</Badge>
                              <Badge variant="outline" className="text-xs">
                                {news.relevanceScore}%
                              </Badge>
                              {news.featured && (
                                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                              )}
                            </div>
                            <CardTitle className="text-xl mb-2">{news.title}</CardTitle>
                            <CardDescription>{news.summary}</CardDescription>
                          </div>
                          {news.imageUrl && (
                            <div className="w-32 h-32 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden">
                              <img
                                src={news.imageUrl}
                                alt={news.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {news.publishedAt && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(news.publishedAt).toLocaleDateString("pt-BR", {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </div>
                            )}
                            {news.author && (
                              <div className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                {news.author}
                              </div>
                            )}
                          </div>
                          <Button variant="default" size="sm" asChild>
                            <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer">
                              Ler notícia completa
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </a>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
