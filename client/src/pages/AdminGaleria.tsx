import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLoginUrl } from "@/const";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import ImageUpload from "@/components/ImageUpload";

export default function AdminGaleria() {
  const { loading, isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    thumbnailUrl: "",
  });

  const { data: images, refetch: refetchImages } = trpc.media.list.useQuery(
    { type: "image" },
    { enabled: isAuthenticated }
  );

  const { data: videos, refetch: refetchVideos } = trpc.media.list.useQuery(
    { type: "video" },
    { enabled: isAuthenticated }
  );

  const createMedia = trpc.media.create.useMutation({
    onSuccess: () => {
      toast.success("Mídia adicionada com sucesso!");
      refetchImages();
      refetchVideos();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao adicionar mídia", { description: error.message });
    },
  });

  const deleteMedia = trpc.media.delete.useMutation({
    onSuccess: () => {
      toast.success("Mídia excluída com sucesso!");
      refetchImages();
      refetchVideos();
    },
    onError: (error: any) => {
      toast.error("Erro ao excluir mídia", { description: error.message });
    },
  });

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [loading, isAuthenticated]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      url: "",
      thumbnailUrl: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMedia.mutate({
      ...formData,
      type: mediaType,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta mídia?")) {
      deleteMedia.mutate({ id });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link href="/admin">
                <Button variant="ghost" size="sm" className="mb-2">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar ao Painel
                </Button>
              </Link>
              <h1 className="text-4xl font-bold text-foreground">Gerenciar Galeria</h1>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Mídia
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Adicionar Mídia</DialogTitle>
                  <DialogDescription>
                    Adicione uma foto ou vídeo à galeria
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Tipo de Mídia</Label>
                    <Tabs value={mediaType} onValueChange={(v) => setMediaType(v as any)}>
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="image">Foto</TabsTrigger>
                        <TabsTrigger value="video">Vídeo</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Título</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                  {mediaType === "image" ? (
                    <ImageUpload
                      label="Foto *"
                      value={formData.url}
                      onChange={(url) => setFormData({ ...formData, url })}
                    />
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="url">URL do Vídeo *</Label>
                      <Input
                        id="url"
                        type="url"
                        value={formData.url}
                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                        required
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                  )}
                  {mediaType === "video" && (
                    <div className="space-y-2">
                      <Label htmlFor="thumbnailUrl">URL da Thumbnail</Label>
                      <Input
                        id="thumbnailUrl"
                        type="url"
                        value={formData.thumbnailUrl}
                        onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                      />
                    </div>
                  )}
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={createMedia.isPending}>
                      Adicionar
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Tabs defaultValue="images" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="images">Fotos</TabsTrigger>
              <TabsTrigger value="videos">Vídeos</TabsTrigger>
            </TabsList>

            <TabsContent value="images" className="mt-6">
              {!images || images.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      Nenhuma foto cadastrada. Clique em "Adicionar Mídia" para começar.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {images.map((media: any) => (
                    <Card key={media.id} className="overflow-hidden">
                      <div className="aspect-video bg-gray-200 relative">
                        <img
                          src={media.url}
                          alt={media.title || "Foto"}
                          className="w-full h-full object-cover"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => handleDelete(media.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold">{media.title || "Sem título"}</h3>
                        {media.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {media.description}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="videos" className="mt-6">
              {!videos || videos.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      Nenhum vídeo cadastrado. Clique em "Adicionar Mídia" para começar.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videos.map((media: any) => (
                    <Card key={media.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold">{media.title || "Sem título"}</h3>
                            {media.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {media.description}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(media.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <a
                          href={media.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          Ver vídeo →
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
