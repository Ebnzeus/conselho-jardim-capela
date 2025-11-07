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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getLoginUrl } from "@/const";
import { ArrowLeft, Plus, Edit, Trash2, FileText, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import FileUpload from "@/components/FileUpload";

const categoryLabels: Record<string, string> = {
  lei_municipal: "Lei Municipal",
  diario_oficial: "Diário Oficial",
  ldo: "LDO - Lei de Diretrizes Orçamentárias",
  loa: "LOA - Lei Orçamentária Anual",
  conselho_gestor: "Legislação sobre Conselhos Gestores",
  direitos_moradores: "Direitos dos Moradores",
  obrigacoes_prefeitura: "Obrigações da Prefeitura",
  outras: "Outras Normas",
};

export default function AdminLegislacao() {
  const { user, loading, isAuthenticated } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const scrapeMutation = trpc.legislation.scrape.useMutation();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "lei_municipal" as any,
    documentUrl: "",
    externalLink: "",
    referenceNumber: "",
    publishDate: "",
    published: true,
  });

  const { data: legislationList, refetch } = trpc.legislation.listAll.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createLegislation = trpc.legislation.create.useMutation({
    onSuccess: () => {
      toast.success("Documento legal adicionado com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao adicionar documento", { description: error.message });
    },
  });

  const updateLegislation = trpc.legislation.update.useMutation({
    onSuccess: () => {
      toast.success("Documento atualizado com sucesso!");
      refetch();
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar documento", { description: error.message });
    },
  });

  const deleteLegislation = trpc.legislation.delete.useMutation({
    onSuccess: () => {
      toast.success("Documento excluído com sucesso!");
      refetch();
    },
    onError: (error: any) => {
      toast.error("Erro ao excluir documento", { description: error.message });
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
      category: "lei_municipal",
      documentUrl: "",
      externalLink: "",
      referenceNumber: "",
      publishDate: "",
      published: true,
    });
    setEditingItem(null);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description || "",
      category: item.category,
      documentUrl: item.documentUrl || "",
      externalLink: item.externalLink || "",
      referenceNumber: item.referenceNumber || "",
      publishDate: item.publishDate ? new Date(item.publishDate).toISOString().split('T')[0] : "",
      published: item.published,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateLegislation.mutate({ id: editingItem.id, ...formData });
    } else {
      createLegislation.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este documento?")) {
      deleteLegislation.mutate({ id });
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Data não informada";
    return new Date(date).toLocaleDateString("pt-BR");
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
              <h1 className="text-4xl font-bold text-foreground">Gerenciar Legislação</h1>
              <p className="text-muted-foreground mt-2">
                Adicione e gerencie documentos legais, leis e normas
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  toast.info("Buscando novas publicações...");
                  scrapeMutation.mutate(undefined, {
                    onSuccess: (result) => {
                      if (result.success) {
                        if (result.newPublications > 0) {
                          toast.success(`${result.newPublications} nova(s) publicação(ões) encontrada(s)!`);
                          refetch();
                        } else {
                          toast.info("Nenhuma nova publicação encontrada.");
                        }
                      } else {
                        toast.error(result.error || "Erro ao buscar publicações");
                      }
                    },
                    onError: () => {
                      toast.error("Erro ao buscar publicações");
                    },
                  });
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Buscar Novas Publicações
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Documento
                  </Button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Editar Documento" : "Novo Documento Legal"}
                  </DialogTitle>
                  <DialogDescription>
                    Preencha os dados do documento legal abaixo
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
                      placeholder="Ex: Lei Municipal nº 12.345/2024"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="referenceNumber">Número de Referência</Label>
                    <Input
                      id="referenceNumber"
                      value={formData.referenceNumber}
                      onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                      placeholder="Ex: Lei nº 12.345/2024"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição</Label>
                    <Textarea
                      id="description"
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Breve descrição do documento"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="publishDate">Data de Publicação</Label>
                    <Input
                      id="publishDate"
                      type="date"
                      value={formData.publishDate}
                      onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })}
                    />
                  </div>

                  <FileUpload
                    label="Documento PDF (Upload)"
                    value={formData.documentUrl}
                    onChange={(url: string) => setFormData({ ...formData, documentUrl: url })}
                    acceptPdf={true}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="externalLink">Link Externo (Opcional)</Label>
                    <Input
                      id="externalLink"
                      type="url"
                      value={formData.externalLink}
                      onChange={(e) => setFormData({ ...formData, externalLink: e.target.value })}
                      placeholder="https://exemplo.com/documento"
                    />
                    <p className="text-xs text-muted-foreground">
                      Link para o documento no site oficial (Diário Oficial, portal da prefeitura, etc.)
                    </p>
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
                    <Button type="submit" disabled={createLegislation.isPending || updateLegislation.isPending}>
                      {editingItem ? "Atualizar" : "Adicionar"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            </div>
          </div>

          <div className="space-y-4">
            {!legislationList || legislationList.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Nenhum documento legal cadastrado. Clique em "Adicionar Documento" para começar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              legislationList.map((item: any) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg">{item.title}</CardTitle>
                          {item.published ? (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                              Publicado
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                              Rascunho
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                            {categoryLabels[item.category]}
                          </span>
                          {item.referenceNumber && (
                            <span className="text-sm text-muted-foreground">
                              {item.referenceNumber}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <CardDescription>{item.description}</CardDescription>
                        )}
                        <div className="mt-2 text-sm text-muted-foreground">
                          Publicado em: {formatDate(item.publishDate)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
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
