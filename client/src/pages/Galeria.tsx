import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ExternalLink } from "lucide-react";

export default function Galeria() {
  const { data: images, isLoading: loadingImages } = trpc.media.list.useQuery({ type: "image" });
  const { data: videos, isLoading: loadingVideos } = trpc.media.list.useQuery({ type: "video" });

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Galeria</h1>
          <p className="text-lg text-muted-foreground mb-12">
            Fotos e vídeos dos eventos e melhorias do bairro
          </p>

          <Tabs defaultValue="fotos" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="fotos">Fotos</TabsTrigger>
              <TabsTrigger value="videos">Vídeos</TabsTrigger>
            </TabsList>
            
            <TabsContent value="fotos" className="mt-6">
              {loadingImages ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando fotos...</p>
                </div>
              ) : !images || images.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Galeria de Fotos</CardTitle>
                    <CardDescription>
                      As fotos dos eventos serão publicadas aqui em breve
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Estamos preparando a galeria de fotos. Em breve você poderá ver imagens 
                      dos eventos e melhorias realizadas no bairro.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {images.map((media: any) => (
                    <Card key={media.id} className="overflow-hidden">
                      <div className="aspect-video bg-gray-200">
                        <img
                          src={media.url}
                          alt={media.title || "Foto"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {(media.title || media.description) && (
                        <CardContent className="p-4">
                          {media.title && <h3 className="font-semibold">{media.title}</h3>}
                          {media.description && (
                            <p className="text-sm text-muted-foreground mt-1">{media.description}</p>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="videos" className="mt-6">
              {loadingVideos ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando vídeos...</p>
                </div>
              ) : !videos || videos.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Galeria de Vídeos</CardTitle>
                    <CardDescription>
                      Os vídeos dos eventos serão publicados aqui em breve
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      Estamos preparando a galeria de vídeos. Em breve você poderá assistir 
                      aos vídeos dos eventos e ações do Conselho.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videos.map((media: any) => (
                    <Card key={media.id}>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2">{media.title || "Vídeo"}</h3>
                        {media.description && (
                          <p className="text-sm text-muted-foreground mb-3">{media.description}</p>
                        )}
                        <a
                          href={media.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          Assistir vídeo
                          <ExternalLink className="h-4 w-4" />
                        </a>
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
