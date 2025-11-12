import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Pencil, Trash2, Plus, ExternalLink, Star } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  { value: "coleta_lixo", label: "Coleta de Lixo" },
  { value: "saude", label: "Saúde" },
  { value: "educacao", label: "Educação" },
  { value: "transporte", label: "Transporte" },
  { value: "documentos", label: "Documentos" },
  { value: "outros", label: "Outros" },
];

export default function AdminLinksUteis() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    category: "outros" as any,
    icon: "",
    featured: 0,
  });

  const { data: links, refetch } = trpc.usefulLinks.listAll.useQuery();
  const createMutation = trpc.usefulLinks.create.useMutation();
  const updateMutation = trpc.usefulLinks.update.useMutation();
  const deleteMutation = trpc.usefulLinks.delete.useMutation();

  const handleOpenDialog = (link?: any) => {
    if (link) {
      setEditingLink(link);
      setFormData({
        title: link.title,
        description: link.description || "",
        url: link.url,
        category: link.category,
        icon: link.icon || "",
        featured: link.featured || 0,
      });
    } else {
      setEditingLink(null);
      setFormData({
        title: "",
        description: "",
        url: "",
        category: "outros",
        icon: "",
        featured: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingLink) {
        await updateMutation.mutateAsync({
          id: editingLink.id,
          ...formData,
        });
        toast.success("Link atualizado com sucesso!");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Link criado com sucesso!");
      }
      refetch();
      setDialogOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar link");
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este link?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Link excluído com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao excluir link");
      console.error(error);
    }
  };

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gerenciar Links Úteis</h1>
          <p className="text-muted-foreground mt-2">
            Cadastre serviços da Prefeitura e outros recursos importantes para os moradores
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Link
        </Button>
      </div>

      <div className="grid gap-4">
        {!links || links.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <ExternalLink className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Nenhum link cadastrado ainda</p>
                <Button onClick={() => handleOpenDialog()} className="mt-4">
                  Adicionar Primeiro Link
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          links.map((link: any) => (
            <Card key={link.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl">{link.title}</CardTitle>
                      {link.featured === 1 && (
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      )}
                    </div>
                    <CardDescription className="mt-2">
                      {CATEGORIES.find(c => c.value === link.category)?.label || link.category}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(link)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(link.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {link.description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{link.description}</p>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    Acessar serviço
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </CardContent>
              )}
            </Card>
          ))
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingLink ? "Editar Link Útil" : "Novo Link Útil"}
            </DialogTitle>
            <DialogDescription>
              Preencha as informações do serviço ou recurso
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ex: Consulta de Coleta de Resíduos"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Breve descrição do serviço"
                  rows={3}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="url">URL *</Label>
                <Input
                  id="url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://exemplo.com"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="category">Categoria *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="icon">Ícone (opcional)</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="Ex: Trash2, Heart, GraduationCap"
                />
                <p className="text-xs text-muted-foreground">
                  Nome do ícone do lucide-react
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured === 1}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked ? 1 : 0 })}
                  className="rounded"
                />
                <Label htmlFor="featured" className="cursor-pointer">
                  Destacar na página inicial
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingLink ? "Salvar Alterações" : "Criar Link"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
