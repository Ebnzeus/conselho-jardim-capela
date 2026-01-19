import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { 
  Plus, 
  Play, 
  Check, 
  X, 
  Star, 
  ExternalLink, 
  Calendar,
  User,
  Trash2,
  Settings
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminNoticiasAgregadas() {
  const utils = trpc.useUtils();
  const [topicDialogOpen, setTopicDialogOpen] = useState(false);
  const [newTopic, setNewTopic] = useState({
    name: "",
    keywords: "",
    description: "",
    active: true,
  });

  // Queries
  const { data: topics } = trpc.newsTopics.listAll.useQuery();
  const { data: aggregatedNews } = trpc.aggregatedNews.listAll.useQuery();
  const { data: logs } = trpc.aggregatorLogs.listRecent.useQuery({ limit: 10 });

  // Mutations
  const createTopic = trpc.newsTopics.create.useMutation({
    onSuccess: () => {
      utils.newsTopics.listAll.invalidate();
      setTopicDialogOpen(false);
      setNewTopic({ name: "", keywords: "", description: "", active: true });
      toast.success("Tema criado com sucesso!");
    },
    onError: (error) => {
      toast.error(`Erro ao criar tema: ${error.message}`);
    },
  });

  const deleteTopic = trpc.newsTopics.delete.useMutation({
    onSuccess: () => {
      utils.newsTopics.listAll.invalidate();
      toast.success("Tema excluído com sucesso!");
    },
  });

  const approveNews = trpc.aggregatedNews.approve.useMutation({
    onSuccess: () => {
      utils.aggregatedNews.listAll.invalidate();
      toast.success("Notícia aprovada!");
    },
  });

  const toggleFeatured = trpc.aggregatedNews.toggleFeatured.useMutation({
    onSuccess: () => {
      utils.aggregatedNews.listAll.invalidate();
      toast.success("Status de destaque atualizado!");
    },
  });

  const deleteNews = trpc.aggregatedNews.delete.useMutation({
    onSuccess: () => {
      utils.aggregatedNews.listAll.invalidate();
      toast.success("Notícia excluída!");
    },
  });

  const runAggregator = trpc.aggregatedNews.runAggregator.useMutation({
    onSuccess: () => {
      utils.aggregatedNews.listAll.invalidate();
      utils.aggregatorLogs.listRecent.invalidate();
      toast.success("Agregador executado com sucesso!");
    },
    onError: (error) => {
      toast.error(`Erro ao executar agregador: ${error.message}`);
    },
  });

  const handleCreateTopic = () => {
    if (!newTopic.name || !newTopic.keywords) {
      toast.error("Nome e palavras-chave são obrigatórios");
      return;
    }

    // Converter keywords em JSON array
    const keywordsArray = newTopic.keywords.split(",").map(k => k.trim()).filter(k => k);
    
    createTopic.mutate({
      ...newTopic,
      keywords: JSON.stringify(keywordsArray),
    });
  };

  const pendingNews = aggregatedNews?.filter((n: any) => !n.approved) || [];
  const approvedNews = aggregatedNews?.filter((n: any) => n.approved) || [];

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">
                Gerenciar Notícias Agregadas
              </h1>
              <p className="text-lg text-muted-foreground">
                Configure temas, aprove notícias e monitore o agregador automático
              </p>
            </div>
            <Button
              onClick={() => runAggregator.mutate({})}
              disabled={runAggregator.isPending}
            >
              <Play className="h-4 w-4 mr-2" />
              Executar Agregador
            </Button>
          </div>

          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="pending">
                Pendentes ({pendingNews.length})
              </TabsTrigger>
              <TabsTrigger value="approved">
                Aprovadas ({approvedNews.length})
              </TabsTrigger>
              <TabsTrigger value="topics">
                Temas ({topics?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="logs">Logs</TabsTrigger>
            </TabsList>

            {/* Notícias Pendentes */}
            <TabsContent value="pending" className="mt-6">
              {pendingNews.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Nenhuma notícia pendente</CardTitle>
                    <CardDescription>
                      Todas as notícias foram revisadas ou o agregador ainda não foi executado
                    </CardDescription>
                  </CardHeader>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingNews.map((news: any) => (
                    <Card key={news.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="secondary">{news.sourceName}</Badge>
                              <Badge variant="outline">
                                Relevância: {news.relevanceScore}%
                              </Badge>
                            </div>
                            <CardTitle className="text-xl mb-2">{news.title}</CardTitle>
                            <CardDescription>{news.summary}</CardDescription>
                          </div>
                          {news.imageUrl && (
                            <div className="w-32 h-32 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden">
                              <img
                                src={news.imageUrl}
                                alt={news.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {news.publishedAt && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(news.publishedAt).toLocaleDateString("pt-BR")}
                              </div>
                            )}
                            {news.author && (
                              <div className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                {news.author}
                              </div>
                            )}
                            <Button variant="ghost" size="sm" asChild>
                              <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteNews.mutate({ id: news.id })}
                            >
                              <X className="h-4 w-4 mr-1" />
                              Rejeitar
                            </Button>
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => approveNews.mutate({ id: news.id })}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Aprovar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Notícias Aprovadas */}
            <TabsContent value="approved" className="mt-6">
              <div className="space-y-4">
                {approvedNews.map((news: any) => (
                  <Card key={news.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">{news.sourceName}</Badge>
                            {news.featured && (
                              <Badge variant="default" className="bg-yellow-500">
                                <Star className="h-3 w-3 mr-1" />
                                Destaque
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-xl">{news.title}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {news.publishedAt && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(news.publishedAt).toLocaleDateString("pt-BR")}
                            </div>
                          )}
                          <Button variant="ghost" size="sm" asChild>
                            <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleFeatured.mutate({ id: news.id, featured: !news.featured })}
                          >
                            <Star className={`h-4 w-4 mr-1 ${news.featured ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                            {news.featured ? 'Remover destaque' : 'Destacar'}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteNews.mutate({ id: news.id })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Temas */}
            <TabsContent value="topics" className="mt-6">
              <div className="mb-4">
                <Button onClick={() => setTopicDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Tema
                </Button>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Palavras-chave</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topics?.map((topic: any) => (
                      <TableRow key={topic.id}>
                        <TableCell className="font-medium">{topic.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {JSON.parse(topic.keywords).slice(0, 3).join(", ")}
                          {JSON.parse(topic.keywords).length > 3 && "..."}
                        </TableCell>
                        <TableCell>
                          <Badge variant={topic.active ? "default" : "secondary"}>
                            {topic.active ? "Ativo" : "Inativo"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                // TODO: Implementar edição de tema
                                toast.info("Funcionalidade de edição em desenvolvimento");
                              }}
                            >
                              <Settings className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteTopic.mutate({ id: topic.id })}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Logs */}
            <TabsContent value="logs" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Execuções</CardTitle>
                  <CardDescription>
                    Últimas execuções do agregador automático de notícias
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data/Hora</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Encontradas</TableHead>
                        <TableHead>Adicionadas</TableHead>
                        <TableHead>Tempo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs?.map((log: any) => (
                        <TableRow key={log.id}>
                          <TableCell>
                            {new Date(log.createdAt).toLocaleString("pt-BR")}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                log.status === "success"
                                  ? "default"
                                  : log.status === "error"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {log.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{log.newsFound}</TableCell>
                          <TableCell>{log.newsAdded}</TableCell>
                          <TableCell>{log.executionTime}s</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Dialog para criar novo tema */}
      <Dialog open={topicDialogOpen} onOpenChange={setTopicDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Tema de Monitoramento</DialogTitle>
            <DialogDescription>
              Configure um novo tema para monitoramento automático de notícias
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome do Tema</Label>
              <Input
                id="name"
                value={newTopic.name}
                onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                placeholder="Ex: Jardim Capela"
              />
            </div>
            <div>
              <Label htmlFor="keywords">Palavras-chave (separadas por vírgula)</Label>
              <Input
                id="keywords"
                value={newTopic.keywords}
                onChange={(e) => setNewTopic({ ...newTopic, keywords: e.target.value })}
                placeholder="Ex: Jardim Capela, M'Boi Mirim, Fundão"
              />
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={newTopic.description}
                onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                placeholder="Descrição opcional do tema"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={newTopic.active}
                onCheckedChange={(checked) => setNewTopic({ ...newTopic, active: checked })}
              />
              <Label htmlFor="active">Tema ativo</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTopicDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateTopic} disabled={createTopic.isPending}>
              Criar Tema
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
