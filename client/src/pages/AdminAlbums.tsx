import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getLoginUrl } from "@/const";
import { ArrowLeft, Plus, Edit, Trash2, Upload, Image as ImageIcon, X } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminAlbums() {
  const { user, loading, isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    coverImageUrl: "",
    published: true,
  });
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: albumsList, refetch } = trpc.albums.listAll.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createAlbum = trpc.albums.create.useMutation({
    onSuccess: () => {
      toast.success("Álbum criado com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao criar álbum", { description: error.message });
    },
  });

  const updateAlbum = trpc.albums.update.useMutation({
    onSuccess: () => {
      toast.success("Álbum atualizado com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar álbum", { description: error.message });
    },
  });

  const deleteAlbum = trpc.albums.delete.useMutation({
    onSuccess: () => {
      toast.success("Álbum excluído com sucesso!");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erro ao excluir álbum", { description: error.message });
    },
  });

  const uploadImage = trpc.media.uploadImage.useMutation();
  const createMedia = trpc.media.create.useMutation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [loading, isAuthenticated]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      coverImageUrl: "",
      published: true,
    });
    setEditingAlbum(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAlbum) {
      updateAlbum.mutate({ id: editingAlbum.id, ...formData });
    } else {
      createAlbum.mutate(formData);
    }
  };

  const handleEdit = (album: any) => {
    setEditingAlbum(album);
    setFormData({
      title: album.title,
      description: album.description || "",
      coverImageUrl: album.coverImageUrl || "",
      published: album.published,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este álbum? Todas as fotos do álbum também serão excluídas.")) {
      deleteAlbum.mutate({ id });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      // Filtrar apenas imagens e vídeos
      const validFiles = files.filter(file => 
        file.type.startsWith('image/') || file.type.startsWith('video/')
      );
      if (validFiles.length < files.length) {
        toast.error(`${files.length - validFiles.length} arquivo(s) ignorado(s). Apenas imagens e vídeos são aceitos.`);
      }
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadPhotos = async () => {
    if (!selectedAlbumId || selectedFiles.length === 0) {
      toast.error("Selecione um álbum e pelo menos uma foto");
      return;
    }

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const file of selectedFiles) {
      try {
        // Converter para base64
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        const base64Data = await base64Promise;

        // Upload para S3
        const { url } = await uploadImage.mutateAsync({
          filename: file.name,
          data: base64Data,
          contentType: file.type,
        });

        // Determinar tipo de mídia
        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
        
        // Criar registro de media
        await createMedia.mutateAsync({
          type: mediaType,
          url,
          albumId: selectedAlbumId,
          title: file.name,
        });

        successCount++;
      } catch (error) {
        console.error("Erro ao fazer upload:", error);
        errorCount++;
      }
    }

    setUploading(false);
    setSelectedFiles([]);
    setUploadDialogOpen(false);
    setSelectedAlbumId(null);

    if (successCount > 0) {
      toast.success(`${successCount} foto(s) enviada(s) com sucesso!`);
    }
    if (errorCount > 0) {
      toast.error(`${errorCount} foto(s) falharam no upload`);
    }

    refetch();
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
              <h1 className="text-3xl font-bold text-foreground">Gerenciar Álbuns</h1>
              <p className="text-muted-foreground">Organize fotos em álbuns temáticos</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Álbum
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingAlbum ? "Editar Álbum" : "Novo Álbum"}</DialogTitle>
                  <DialogDescription>
                    {editingAlbum ? "Atualize as informações do álbum" : "Crie um novo álbum para organizar fotos"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Álbum *</Label>
                    <Input
                      id="title"
                      placeholder="Ex: Reunião Janeiro 2025, Festa Junina..."
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      placeholder="Descrição do álbum..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="published"
                      checked={formData.published}
                      onCheckedChange={(checked) => setFormData({ ...formData, published: checked as boolean })}
                    />
                    <Label htmlFor="published" className="cursor-pointer">
                      Publicar álbum (visível na galeria pública)
                    </Label>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button type="submit" disabled={createAlbum.isPending || updateAlbum.isPending}>
                      {editingAlbum ? "Atualizar" : "Criar"} Álbum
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
            {!albumsList || albumsList.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    Nenhum álbum cadastrado. Clique em "Novo Álbum" para começar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              albumsList.map((album: any) => (
                <Card key={album.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle>{album.title}</CardTitle>
                          {album.published ? (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                              Publicado
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                              Rascunho
                            </span>
                          )}
                        </div>
                        <CardDescription>
                          {album.description || "Sem descrição"}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => {
                            setSelectedAlbumId(album.id);
                            setUploadDialogOpen(true);
                          }}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Fotos
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(album)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(album.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Dialog de Upload Múltiplo */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Múltiplo de Fotos e Vídeos</DialogTitle>
            <DialogDescription>
              Selecione várias fotos e vídeos de uma vez para adicionar ao álbum
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus className="h-4 w-4 mr-2" />
                Selecionar Fotos/Vídeos
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Você pode selecionar múltiplas fotos e vídeos de uma vez
              </p>
            </div>

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Arquivos Selecionados ({selectedFiles.length})</Label>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                      <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1 text-sm truncate">{file.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleUploadPhotos}
                disabled={uploading || selectedFiles.length === 0}
              >
                {uploading ? "Enviando..." : `Enviar ${selectedFiles.length} Arquivo(s)`}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setUploadDialogOpen(false);
                  setSelectedFiles([]);
                  setSelectedAlbumId(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
