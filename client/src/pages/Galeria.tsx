import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Image as ImageIcon, Calendar, ExternalLink, Video, Youtube } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getProxiedImageUrl } from "@/lib/imageProxy";

export default function Galeria() {
  const { data: albums, isLoading } = trpc.albums.listPublished.useQuery();
  const { data: videos, isLoading: loadingVideos } = trpc.media.list.useQuery({ type: "video" });
  const [selectedAlbum, setSelectedAlbum] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: albumPhotos } = trpc.albums.getMedia.useQuery(
    { albumId: selectedAlbum?.id },
    { enabled: !!selectedAlbum }
  );

  const handleAlbumClick = (album: any) => {
    setSelectedAlbum(album);
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Galeria</h1>
          <p className="text-lg text-muted-foreground mb-12">
            Fotos e vídeos dos eventos e melhorias do bairro
          </p>

          <Tabs defaultValue="albums" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="albums">Fotos por Álbum</TabsTrigger>
              <TabsTrigger value="videos">Vídeos</TabsTrigger>
            </TabsList>
            
            <TabsContent value="albums" className="mt-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Carregando álbuns...</p>
                </div>
              ) : !albums || albums.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Galeria de Fotos</CardTitle>
                <CardDescription>
                  Os álbuns de fotos serão publicados aqui em breve
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Estamos preparando a galeria de fotos. Em breve você poderá ver imagens 
                  dos eventos e melhorias realizadas no bairro organizadas por álbuns.
                </p>
              </CardContent>
            </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {albums.map((album: any) => (
                <Card 
                  key={album.id} 
                  className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleAlbumClick(album)}
                >
                  {album.coverImageUrl ? (
                    <div className="aspect-video bg-gray-200">
                      <img
                        src={getProxiedImageUrl(album.coverImageUrl)}
                        alt={album.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                      <ImageIcon className="h-16 w-16 text-purple-400" />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <h3 className="font-bold text-lg mb-2">{album.title}</h3>
                    {album.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {album.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(album.createdAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="videos" className="mt-6">
              {/* Banner do Canal */}
              <Card className="mb-6 bg-gradient-to-r from-red-600 to-red-700 text-white border-none">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Youtube className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <h3 className="text-xl font-bold mb-2">Inscreva-se no Nosso Canal!</h3>
                      <p className="text-red-100">
                        Acompanhe todas as reuniões, ações e conquistas do Conselho Gestor
                      </p>
                    </div>
                    <Button 
                      asChild 
                      size="lg"
                      className="bg-white text-red-600 hover:bg-red-50 flex-shrink-0"
                    >
                      <a 
                        href="https://youtube.com/@conselhogestorjardimcapela" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2"
                      >
                        <Youtube className="h-5 w-5" />
                        Inscrever-se
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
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
                        <div className="flex items-start gap-3">
                          <div className="bg-red-100 p-3 rounded-lg">
                            <Video className="h-6 w-6 text-red-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold mb-1">{media.title || "Vídeo"}</h3>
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
                          </div>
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

      {/* Dialog de Fotos do Álbum */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedAlbum?.title}</DialogTitle>
            {selectedAlbum?.description && (
              <p className="text-sm text-muted-foreground mt-2">
                {selectedAlbum.description}
              </p>
            )}
          </DialogHeader>
          <div className="mt-4">
            {!albumPhotos || albumPhotos.length === 0 ? (
              <div className="text-center py-12">
                <ImageIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Este álbum ainda não possui fotos
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {albumPhotos.map((photo: any) => (
                  <div 
                    key={photo.id} 
                    className="aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => window.open(getProxiedImageUrl(photo.url), '_blank')}
                  >
                    <img
                      src={getProxiedImageUrl(photo.url)}
                      alt={photo.title || "Foto"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
