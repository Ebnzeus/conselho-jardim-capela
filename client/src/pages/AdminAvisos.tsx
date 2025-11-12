import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { AlertCircle, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function AdminAvisos() {
  const { user, loading } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "info" as "info" | "warning" | "urgent",
    expiresAt: "",
  });

  const { data: announcements, refetch } = trpc.announcements.listAll.useQuery();
  const createMutation = trpc.announcements.create.useMutation();
  const updateMutation = trpc.announcements.update.useMutation();
  const deleteMutation = trpc.announcements.delete.useMutation();

  if (loading) {
    return <div className="container py-8">Carregando...</div>;
  }

  if (!user) {
    return (
      <div className="container py-8">
        <p>Você precisa estar logado para acessar esta página.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          title: formData.title,
          content: formData.content,
          type: formData.type,
          expiresAt: formData.expiresAt || null,
        });
        toast.success("Aviso atualizado!");
      } else {
        await createMutation.mutateAsync({
          title: formData.title,
          content: formData.content,
          type: formData.type,
          expiresAt: formData.expiresAt,
        });
        toast.success("Aviso criado!");
      }
      setShowForm(false);
      setFormData({ title: "", content: "", type: "info", expiresAt: "" });
      setEditingId(null);
      refetch();
    } catch (error) {
      toast.error("Erro ao salvar aviso");
      console.error(error);
    }
  };

  const handleEdit = (announcement: any) => {
    setEditingId(announcement.id);
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      expiresAt: announcement.expiresAt ? new Date(announcement.expiresAt).toISOString().slice(0, 16) : "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este aviso?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Aviso excluído!");
      refetch();
    } catch (error) {
      toast.error("Erro ao excluir aviso");
      console.error(error);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "urgent": return "text-red-600 bg-red-50 border-red-200";
      case "warning": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      default: return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "urgent": return "Urgente";
      case "warning": return "Atenção";
      default: return "Informação";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gerenciar Avisos</h1>
            <p className="text-gray-600 mt-2">Adicione e gerencie avisos importantes para os moradores</p>
          </div>
          <Link href="/admin">
            <Button variant="outline">Voltar ao Admin</Button>
          </Link>
        </div>

        <div className="mb-8">
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            {showForm ? "Cancelar" : "Novo Aviso"}
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingId ? "Editar Aviso" : "Novo Aviso"}</CardTitle>
              <CardDescription>Preencha os dados do aviso</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="content">Conteúdo *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={4}
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Tipo de Aviso</Label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="info">Informação</SelectItem>
                        <SelectItem value="warning">Atenção</SelectItem>
                        <SelectItem value="urgent">Urgente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="expiresAt">Data de Expiração (opcional)</Label>
                    <Input
                      id="expiresAt"
                      type="datetime-local"
                      value={formData.expiresAt}
                      onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Deixe em branco para não expirar
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit">
                    {editingId ? "Atualizar" : "Criar"} Aviso
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                      setFormData({ title: "", content: "", type: "info", expiresAt: "" });
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Avisos Cadastrados</h2>
          {announcements && announcements.length > 0 ? (
            <div className="grid gap-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id} className={`border-2 ${getTypeColor(announcement.type)}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="h-5 w-5" />
                          <span className="text-xs font-semibold uppercase">
                            {getTypeLabel(announcement.type)}
                          </span>
                        </div>
                        <CardTitle>{announcement.title}</CardTitle>
                        <CardDescription className="mt-2">
                          Criado em: {new Date(announcement.createdAt).toLocaleString("pt-BR")}
                          {announcement.expiresAt && (
                            <> • Expira em: {new Date(announcement.expiresAt).toLocaleString("pt-BR")}</>
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEdit(announcement)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDelete(announcement.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{announcement.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                Nenhum aviso cadastrado ainda.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
