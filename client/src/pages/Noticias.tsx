import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Calendar } from "lucide-react";

export default function Noticias() {
  const { data: news, isLoading } = trpc.news.listPublished.useQuery();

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
          <p className="text-lg text-muted-foreground mb-12">
            Acompanhe as últimas notícias e ações do Conselho Gestor Jardim Capela
          </p>

          <div className="space-y-6">
            {!news || news.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Em breve</CardTitle>
                  <CardDescription>
                    As notícias e ações do Conselho serão publicadas aqui em breve.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Estamos preparando o sistema de publicação de notícias. Em breve você poderá 
                    acompanhar todas as ações e iniciativas do Conselho Gestor.
                  </p>
                </CardContent>
              </Card>
            ) : (
              news.map((item: any) => (
                <Card key={item.id}>
                  {item.coverImage && (
                    <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(item.publishedAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {item.summary && (
                      <p className="text-muted-foreground mb-4 font-medium">{item.summary}</p>
                    )}
                    <p className="text-foreground whitespace-pre-wrap">{item.content}</p>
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
