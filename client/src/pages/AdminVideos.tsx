import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { getLoginUrl } from "@/const";
import { ArrowLeft, Plus, Edit, Trash2, Video, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminVideos() {
  const { user, loading, isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    isShort: false,
  });

  const { data: videosList, refetch } = trpc.media.list.useQuery({ type: "video" }, {
    enabled: isAuthenticated,
  });

  const createVideo = trpc.media.create.useMutation({
    onSuccess: () => {
      toast.success("Vídeo adicionado com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao adicionar vídeo", { description: error.message });
    },
  });

  const deleteVideo = trpc.media.delete.useMutation({
    onSuccess: () => {
      toast.success("Vídeo excluído com sucesso!");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erro ao excluir vídeo", { description: error.message });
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
      isShort: false,
    });
    setEditingVideo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar URL do YouTube
    if (!formData.url.includes('youtube.com') && !formData.url.includes('youtu.be')) {
      toast.error("Por favor, insira uma URL válida do YouTube");
      return;
    }

    createVideo.mutate({
      ...formData,
      type: "video",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este vídeo?")) {
      deleteVideo.mutate({ id });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" size="icon" asChild>
              <Link href="/admin">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground">Gerenciar Vídeos</h1>
              <p className="text-muted-foreground">Adicionar vídeos do YouTube</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Vídeo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Adicionar Vídeo do YouTube</DialogTitle>
                  <DialogDescription>
                    Insira o link do vídeo do YouTube
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">URL do Vídeo (YouTube) *</Label>
                    <Input
                      id="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Cole o link completo do vídeo do YouTube
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Vídeo *</Label>
                    <Input
                      id="title"
                      placeholder="Ex: Reunião do Conselho - Janeiro 2025"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      placeholder="Descrição do vídeo..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isShort"
                      checked={formData.isShort}
                      onChange={(e) => setFormData({ ...formData, isShort: e.target.checked })}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <Label htmlFor="isShort" className="cursor-pointer">
                      Este é um Short (vídeo vertical curto)
                    </Label>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button type="submit" disabled={createVideo.isPending}>
                      Adicionar Vídeo
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {!videosList || videosList.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Video className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Nenhum vídeo cadastrado. Clique em "Novo Vídeo" para adicionar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videosList.map((video: any) => (
                  <Card key={video.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            <Video className="h-5 w-5 text-red-600" />
                            {video.title}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {video.description || "Sem descrição"}
                          </CardDescription>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(video.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Button asChild variant="default" className="w-full gap-2">
                        <a href={video.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                          Assistir no YouTube
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
