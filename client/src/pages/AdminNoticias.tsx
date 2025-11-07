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
import { ArrowLeft, Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import FileUpload from "@/components/FileUpload";

export default function AdminNoticias() {
  const { user, loading, isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    coverImage: "",
    externalLink: "",
    published: false,
  });
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);

  const { data: newsList, refetch } = trpc.news.listAll.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createNews = trpc.news.create.useMutation({
    onSuccess: () => {
      toast.success("Notícia criada com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao criar notícia", { description: error.message });
    },
  });

  const updateNews = trpc.news.update.useMutation({
    onSuccess: () => {
      toast.success("Notícia atualizada com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar notícia", { description: error.message });
    },
  });

  const deleteNews = trpc.news.delete.useMutation({
    onSuccess: () => {
      toast.success("Notícia excluída com sucesso!");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erro ao excluir notícia", { description: error.message });
    },
  });

  const togglePublish = trpc.news.togglePublish.useMutation({
    onSuccess: (_, variables) => {
      toast.success(variables.published ? "Notícia publicada!" : "Notícia despublicada!");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erro ao alterar status", { description: error.message });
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
      summary: "",
      content: "",
      coverImage: "",
      externalLink: "",
      published: false,
    });
    setAdditionalImages([]);
    setEditingNews(null);
  };

  const handleEdit = (news: any) => {
    setEditingNews(news);
    setFormData({
      title: news.title,
      summary: news.summary || "",
      content: news.content,
      coverImage: news.coverImage || "",
      externalLink: news.externalLink || "",
      published: news.published,
    });
    // TODO: Carregar imagens adicionais
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNews) {
      updateNews.mutate({ id: editingNews.id, ...formData });
    } else {
      createNews.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta notícia?")) {
      deleteNews.mutate({ id });
    }
  };

  const handleTogglePublish = (id: number, currentStatus: boolean) => {
    togglePublish.mutate({ id, published: !currentStatus });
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
              <h1 className="text-4xl font-bold text-foreground">Gerenciar Notícias</h1>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Notícia
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingNews ? "Editar Notícia" : "Nova Notícia"}
                  </DialogTitle>
                  <DialogDescription>
                    Preencha os dados da notícia abaixo
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="summary">Resumo</Label>
                    <Textarea
                      id="summary"
                      rows={2}
                      value={formData.summary}
                      onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Conteúdo *</Label>
                    <Textarea
                      id="content"
                      rows={8}
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      required
                    />
                  </div>
                  <FileUpload
                    label="Imagem de Capa ou Documento"
                    value={formData.coverImage}
                    onChange={(url) => setFormData({ ...formData, coverImage: url })}
                    acceptPdf={true}
                  />
                  
                  <div className="space-y-2">
                    <Label htmlFor="externalLink">Link Externo (opcional)</Label>
                    <Input
                      id="externalLink"
                      type="url"
                      placeholder="https://facebook.com/post/..."
                      value={formData.externalLink}
                      onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
                    />
                    <p className="text-xs text-gray-500">
                      Link para a postagem original (Facebook, Instagram, etc.)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Imagens Adicionais (opcional)</Label>
                    <div className="space-y-2">
                      {additionalImages.map((img, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <Input value={img} disabled className="flex-1" />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAdditionalImages(additionalImages.filter((_, i) => i !== index));
                            }}
                          >
                            Remover
                          </Button>
                        </div>
                      ))}
                      <FileUpload
                        label="Adicionar Imagem ou Documento"
                        value=""
                        onChange={(url) => {
                          if (url) {
                            setAdditionalImages([...additionalImages, url]);
                          }
                        }}
                        acceptPdf={true}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="published"
                      checked={formData.published}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, published: checked as boolean })
                      }
                    />
                    <Label htmlFor="published">Publicar imediatamente</Label>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={createNews.isPending || updateNews.isPending}>
                      {editingNews ? "Atualizar" : "Criar"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {!newsList || newsList.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    Nenhuma notícia cadastrada. Clique em "Nova Notícia" para começar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              newsList.map((news: any) => (
                <Card key={news.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle>{news.title}</CardTitle>
                          {news.published ? (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                              Publicada
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                              Rascunho
                            </span>
                          )}
                        </div>
                        <CardDescription>
                          {news.summary || "Sem resumo"}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant={news.published ? "outline" : "default"}
                          size="icon"
                          onClick={() => handleTogglePublish(news.id, news.published)}
                          title={news.published ? "Despublicar" : "Publicar"}
                        >
                          {news.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(news)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(news.id)}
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
    </div>
  );
}
