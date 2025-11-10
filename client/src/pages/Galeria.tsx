import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Image as ImageIcon, Calendar } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Galeria() {
  const { data: albums, isLoading } = trpc.albums.listPublished.useQuery();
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
          <h1 className="text-4xl font-bold text-foreground mb-4">Galeria de Fotos</h1>
          <p className="text-lg text-muted-foreground mb-12">
            Álbuns de fotos dos eventos e melhorias do bairro
          </p>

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
                        src={album.coverImageUrl}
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
                    onClick={() => window.open(photo.url, '_blank')}
                  >
                    <img
                      src={photo.url}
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
