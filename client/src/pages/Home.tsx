import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { NewsCarousel } from "@/components/NewsCarousel";
import { 
  Newspaper, 
  Scale, 
  ImageIcon, 
  Users, 
  Calendar,
  AlertCircle,
  Trophy,
  ArrowRight
} from "lucide-react";

export default function Home() {
  // Buscar dados
  const { data: featuredNews } = trpc.news.listPublished.useQuery();
  const { data: upcomingEvents } = trpc.events.listUpcoming.useQuery();
  const { data: announcements } = trpc.announcements.listActive.useQuery();
  const { data: recentLegislation } = trpc.legislation.listPublished.useQuery();
  const { data: allMedia } = trpc.media.list.useQuery({ type: 'image' });

  // Filtrar notícias em destaque (últimas 3)
  const highlightedNews = featuredNews?.slice(0, 3) || [];
  
  // Próximos 3 eventos
  const nextEvents = upcomingEvents?.slice(0, 3) || [];
  
  // Avisos ativos
  const activeAnnouncements = announcements?.slice(0, 2) || [];
  
  // Legislação recente (últimas 3)
  const latestLegislation = recentLegislation?.slice(0, 3) || [];
  
  // Fotos recentes (últimas 6)
  const recentPhotos = allMedia?.slice(0, 6) || [];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section com Carrossel */}
      <section className="bg-gradient-to-b from-green-50 to-white py-12">
        <div className="container">
          {highlightedNews.length > 0 && (
            <NewsCarousel news={highlightedNews} />
          )}
          
          {highlightedNews.length === 0 && (
            <div className="text-center py-20">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Bem-vindo ao Conselho Gestor Jardim Capela
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                Trabalhando juntos pelo desenvolvimento e bem-estar da nossa comunidade.
                Transparência, participação e compromisso com o bairro.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/noticias">
                  <Button size="lg">
                    Ver Notícias
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/cadastro">
                  <Button variant="outline" size="lg">
                    Cadastre-se
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Avisos Importantes */}
      {activeAnnouncements.length > 0 && (
        <section className="bg-yellow-50 border-y border-yellow-200 py-6">
          <div className="container">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-900 mb-2">Avisos Importantes</h3>
                <div className="space-y-2">
                  {activeAnnouncements.map((announcement) => (
                    <div key={announcement.id} className="text-sm text-yellow-800">
                      <strong>{announcement.title}:</strong> {announcement.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Próximos Eventos */}
      {nextEvents.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Próximos Eventos</h2>
                <p className="text-gray-600">Participe das reuniões e atividades do Conselho</p>
              </div>
              <Calendar className="h-12 w-12 text-primary" />
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {nextEvents.map((event) => (
                <Card key={event.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="secondary">
                        {new Date(event.eventDate).toLocaleDateString("pt-BR")}
                      </Badge>
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{event.title}</CardTitle>
                  </CardHeader>
                  {event.description && (
                    <CardContent>
                      <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                      {event.location && (
                        <p className="text-xs text-gray-500 mt-2">📍 {event.location}</p>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Como Participar */}
      <section className="py-16 bg-gray-50">
        <div className="container">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Como Participar</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Conheça as formas de acompanhar e participar das ações do Conselho Gestor
          </p>

          <div className="grid md:grid-cols-4 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Newspaper className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Notícias e Ações</CardTitle>
                <CardDescription>
                  Acompanhe todas as ações e iniciativas do Conselho Gestor
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/noticias">
                  <Button variant="ghost" className="w-full">
                    Acessar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Scale className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Legislação</CardTitle>
                <CardDescription>
                  Conheça as leis, normas e direitos dos moradores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/legislacao">
                  <Button variant="ghost" className="w-full">
                    Acessar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <ImageIcon className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Galeria de Mídia</CardTitle>
                <CardDescription>
                  Veja fotos e vídeos dos eventos e melhorias do bairro
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/galeria">
                  <Button variant="ghost" className="w-full">
                    Acessar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Cadastro de Moradores</CardTitle>
                <CardDescription>
                  Cadastre-se para receber informações e participar das decisões
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/cadastro">
                  <Button variant="ghost" className="w-full">
                    Acessar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Galeria em Destaque */}
      {recentPhotos.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Galeria em Destaque</h2>
                <p className="text-gray-600">Confira as fotos recentes do bairro</p>
              </div>
              <Link href="/galeria">
                <Button variant="outline">
                  Ver Todas
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentPhotos.map((photo: any) => (
                <div key={photo.id} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={photo.url}
                    alt={photo.title || "Foto do bairro"}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Legislação Recente */}
      {latestLegislation.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Legislação Recente</h2>
                <p className="text-gray-600">Atualizações e publicações importantes</p>
              </div>
              <Link href="/legislacao">
                <Button variant="outline">
                  Ver Todas
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {latestLegislation.map((law) => (
                <Card key={law.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <Badge variant="outline" className="w-fit mb-2">
                      {law.category === 'lei_municipal' && 'Lei Municipal'}
                      {law.category === 'diario_oficial' && 'Diário Oficial'}
                      {law.category === 'ldo' && 'LDO'}
                      {law.category === 'loa' && 'LOA'}
                    </Badge>
                    <CardTitle className="text-lg">{law.title}</CardTitle>
                    {law.referenceNumber && (
                      <p className="text-sm text-gray-500">{law.referenceNumber}</p>
                    )}
                  </CardHeader>
                  {law.description && (
                    <CardContent>
                      <p className="text-sm text-gray-600 line-clamp-2">{law.description}</p>
                      {law.documentUrl && (
                        <a 
                          href={law.documentUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline mt-2 inline-block"
                        >
                          Ler na íntegra →
                        </a>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Call to Action */}
      <section className="py-16 bg-primary text-white">
        <div className="container text-center">
          <Trophy className="h-16 w-16 mx-auto mb-6 opacity-90" />
          <h2 className="text-3xl font-bold mb-4">Faça Parte da Nossa Comunidade</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Cadastre-se para receber atualizações sobre as ações do Conselho e participar das decisões
            que impactam nosso bairro.
          </p>
          <Link href="/cadastro">
            <Button size="lg" variant="secondary">
              Cadastrar Agora
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
