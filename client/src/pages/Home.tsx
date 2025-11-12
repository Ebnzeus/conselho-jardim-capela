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
  ArrowRight,
  ExternalLink,
  Youtube
} from "lucide-react";
import { getProxiedImageUrl } from "@/lib/imageProxy";
import { getYouTubeEmbedUrl } from "@/lib/youtubeUtils";

export default function Home() {
  // Buscar dados
  const { data: featuredNews } = trpc.news.listPublished.useQuery();
  const { data: upcomingEvents } = trpc.events.listUpcoming.useQuery();
  const { data: announcements } = trpc.announcements.listActive.useQuery();
  const { data: recentLegislation } = trpc.legislation.listPublished.useQuery();
  const { data: allMedia } = trpc.media.list.useQuery({ type: 'image' });
  const { data: allVideos } = trpc.media.list.useQuery({ type: 'video' });
  const { data: featuredLinks } = trpc.usefulLinks.listFeatured.useQuery();

  // Filtrar notícias em destaque (últimas 3)
  const highlightedNews = featuredNews?.slice(0, 3) || [];
  
  // Filtrar Shorts (últimos 4)
  const featuredShorts = allVideos?.filter(v => v.isShort).slice(0, 4) || [];
  
  // Vídeos regulares (não-Shorts) para player em destaque
  const regularVideos = allVideos?.filter(v => !v.isShort) || [];
  const randomVideo = regularVideos.length > 0 
    ? regularVideos[Math.floor(Math.random() * regularVideos.length)] 
    : null;
  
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
      <section className="relative bg-gradient-to-br from-green-600 via-green-700 to-green-800 py-16 md:py-20 overflow-hidden">
        {/* Padrão decorativo de fundo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="container relative z-10">
          {highlightedNews.length > 0 ? (
            <div className="animate-fade-in">
              <NewsCarousel news={highlightedNews} />
            </div>
          ) : (
            <div className="text-center py-12 md:py-20 animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                Bem-vindo ao<br />
                <span className="text-green-100">Conselho Gestor Jardim Capela</span>
              </h1>
              <p className="text-xl md:text-2xl text-green-50 mb-10 max-w-3xl mx-auto leading-relaxed">
                Trabalhando juntos pelo desenvolvimento e bem-estar da nossa comunidade.
                Transparência, participação e compromisso com o bairro.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/noticias">
                  <Button size="lg" variant="secondary" className="text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all">
                    Ver Notícias
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/cadastro">
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-sm">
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
        <section className="bg-gradient-to-r from-yellow-50 to-amber-50 border-y border-yellow-200 py-6 shadow-sm animate-slide-in-down">
          <div className="container">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 bg-yellow-400 rounded-full p-2">
                <AlertCircle className="h-6 w-6 text-yellow-900" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-yellow-900 mb-3 text-lg">⚠️ Avisos Importantes</h3>
                <div className="space-y-3">
                  {activeAnnouncements.map((announcement) => (
                    <div key={announcement.id} className="bg-white/60 rounded-lg p-3 border border-yellow-200">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <strong className="text-yellow-900">{announcement.title}:</strong>{" "}
                          <span className="text-yellow-800">{announcement.content}</span>
                        </div>
                        {announcement.expiresAt && (
                          <span className="text-xs text-yellow-700 whitespace-nowrap">
                            Expira: {new Date(announcement.expiresAt).toLocaleDateString("pt-BR")}
                          </span>
                        )}
                      </div>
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
        <section className="py-20 bg-gradient-to-b from-white to-gray-50 animate-fade-in">
          <div className="container">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-4">
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-4xl font-bold text-gray-900 mb-3">Próximos Eventos</h2>
              <p className="text-xl text-gray-600">Participe das reuniões e atividades do Conselho</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {nextEvents.map((event, index) => (
                <Card 
                  key={event.id} 
                  className="hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start mb-3">
                      <Badge variant="secondary" className="text-sm px-3 py-1">
                        {new Date(event.eventDate).toLocaleDateString("pt-BR", { 
                          day: '2-digit', 
                          month: 'long',
                          year: 'numeric'
                        })}
                      </Badge>
                      <div className="bg-green-100 rounded-full p-2">
                        <Calendar className="h-5 w-5 text-green-600" />
                      </div>
                    </div>
                    <CardTitle className="text-xl leading-tight">{event.title}</CardTitle>
                  </CardHeader>
                  {event.description && (
                    <CardContent>
                      <p className="text-gray-600 line-clamp-3 mb-3">{event.description}</p>
                      {event.location && (
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <span>📍</span> {event.location}
                        </p>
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
      <section className="py-20 bg-white">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-3">Como Participar</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Conheça as formas de acompanhar e participar das ações do Conselho Gestor
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Newspaper,
                title: "Notícias e Ações",
                description: "Acompanhe todas as ações e iniciativas do Conselho Gestor",
                href: "/noticias",
                color: "blue"
              },
              {
                icon: Scale,
                title: "Legislação",
                description: "Conheça as leis, normas e direitos dos moradores",
                href: "/legislacao",
                color: "purple"
              },
              {
                icon: ImageIcon,
                title: "Galeria de Mídia",
                description: "Veja fotos e vídeos dos eventos e melhorias do bairro",
                href: "/galeria",
                color: "pink"
              },
              {
                icon: Users,
                title: "Cadastro de Moradores",
                description: "Cadastre-se para receber informações e participar das decisões",
                href: "/cadastro",
                color: "green"
              }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <Card 
                  key={item.title} 
                  className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 bg-${item.color}-100 rounded-2xl mb-4 mx-auto group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-8 w-8 text-${item.color}-600`} />
                    </div>
                    <CardTitle className="text-xl mb-2">{item.title}</CardTitle>
                    <CardDescription className="text-base">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href={item.href}>
                      <Button variant="ghost" className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
                        Acessar
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Galeria em Destaque */}
      {recentPhotos.length > 0 && (
        <section className="py-20 bg-gradient-to-b from-gray-50 to-white animate-fade-in">
          <div className="container">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12">
              <div className="text-center md:text-left mb-6 md:mb-0">
                <h2 className="text-4xl font-bold text-gray-900 mb-3">Galeria em Destaque</h2>
                <p className="text-xl text-gray-600">Confira as fotos recentes do bairro</p>
              </div>
              <Link href="/galeria">
                <Button size="lg" variant="outline" className="shadow-sm hover:shadow-md">
                  Ver Todas as Fotos
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentPhotos.map((photo: any, index) => (
                <div 
                  key={photo.id} 
                  className="aspect-square overflow-hidden rounded-xl bg-gray-100 shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <img
                    src={getProxiedImageUrl(photo.url)}
                    alt={photo.title || "Foto do bairro"}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Legislação Recente */}
      {latestLegislation.length > 0 && (
        <section className="py-20 bg-white animate-fade-in">
          <div className="container">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12">
              <div className="text-center md:text-left mb-6 md:mb-0">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-2xl mb-4">
                  <Scale className="h-8 w-8 text-purple-600" />
                </div>
                <h2 className="text-4xl font-bold text-gray-900 mb-3">Legislação Recente</h2>
                <p className="text-xl text-gray-600">Atualizações e publicações importantes</p>
              </div>
              <Link href="/legislacao">
                <Button size="lg" variant="outline" className="shadow-sm hover:shadow-md">
                  Ver Toda Legislação
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {latestLegislation.map((law, index) => (
                <Card 
                  key={law.id} 
                  className="hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border-2 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <Badge variant="outline" className="w-fit mb-3 text-sm px-3 py-1">
                      {law.category === 'lei_municipal' && '📜 Lei Municipal'}
                      {law.category === 'diario_oficial' && '📰 Diário Oficial'}
                      {law.category === 'ldo' && '💰 LDO'}
                      {law.category === 'loa' && '💰 LOA'}
                    </Badge>
                    <CardTitle className="text-xl leading-tight mb-2">{law.title}</CardTitle>
                    {law.referenceNumber && (
                      <p className="text-sm text-gray-500 font-medium">{law.referenceNumber}</p>
                    )}
                  </CardHeader>
                  {law.description && (
                    <CardContent>
                      <p className="text-gray-600 line-clamp-3 mb-4">{law.description}</p>
                      {law.documentUrl && (
                        <a 
                          href={law.documentUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
                        >
                          Ler na íntegra
                          <ExternalLink className="h-4 w-4" />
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

      {/* Seção de Vídeo em Destaque */}
      {randomVideo && getYouTubeEmbedUrl(randomVideo.url) && (
        <section className="py-16 bg-white">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  Vídeo em Destaque
                </h2>
                <p className="text-gray-600 text-lg">
                  Confira nosso conteúdo no YouTube
                </p>
              </div>
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-gray-900">
                <iframe
                  src={getYouTubeEmbedUrl(randomVideo.url) || ''}
                  title={randomVideo.title || 'Vídeo do YouTube'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <div className="mt-6 text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {randomVideo.title}
                </h3>
                {randomVideo.description && (
                  <p className="text-gray-600 mb-4">
                    {randomVideo.description}
                  </p>
                )}
                <Button asChild variant="default" className="bg-green-600 hover:bg-green-700">
                  <a 
                    href="/galeria" 
                    className="flex items-center gap-2"
                  >
                    Ver Mais Vídeos
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Seção de Shorts em Destaque */}
      {featuredShorts.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  Shorts em Destaque
                </h2>
                <p className="text-gray-600">
                  Confira os últimos Shorts do nosso canal
                </p>
              </div>
              <Button asChild variant="outline">
                <a 
                  href="https://youtube.com/@conselhogestorjardimcapela/shorts" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  Ver Todos
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredShorts.map((short: any) => (
                <a
                  key={short.id}
                  href={short.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-[9/16] bg-gray-900 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                  <div className="absolute top-4 right-4 z-20">
                    <div className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                      SHORT
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                    <h3 className="text-white font-bold text-sm line-clamp-2 mb-2">
                      {short.title}
                    </h3>
                    <div className="flex items-center gap-2 text-white/80 text-xs">
                      <Youtube className="h-4 w-4" />
                      <span>Assistir no YouTube</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-white border-b-8 border-b-transparent ml-1" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Seção de Links Úteis em Destaque */}
      {featuredLinks && featuredLinks.length > 0 && (
        <section className="py-16 bg-gradient-to-br from-cyan-50 to-blue-50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Serviços Úteis
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Acesse rapidamente serviços da Prefeitura e recursos importantes
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {featuredLinks.slice(0, 3).map((link: any) => (
                <Card key={link.id} className="hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <CardTitle className="text-lg">{link.title}</CardTitle>
                    {link.description && (
                      <CardDescription>{link.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <Button asChild variant="default" className="w-full">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        Acessar Serviço
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center">
              <Button asChild variant="outline" size="lg">
                <a href="/links-uteis" className="flex items-center gap-2">
                  Ver Todos os Links Úteis
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Seção de Redes Sociais */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-2xl mb-6">
              <Youtube className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Acompanhe Nosso Canal no YouTube
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Vídeos das reuniões, ações do Conselho e conquistas da comunidade.
              Inscreva-se para não perder nenhuma atualização!
            </p>
            <Button 
              asChild 
              size="lg"
              className="bg-red-600 hover:bg-red-700 text-white text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all"
            >
              <a 
                href="https://youtube.com/@conselhogestorjardimcapela" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Youtube className="h-6 w-6" />
                Inscreva-se no Canal
                <ArrowRight className="h-5 w-5" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative py-20 bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white overflow-hidden">
        {/* Padrão decorativo de fundo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="container text-center relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl mb-6 animate-bounce-slow">
            <Trophy className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Faça Parte da Nossa Comunidade</h2>
          <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto text-green-50 leading-relaxed">
            Cadastre-se para receber atualizações sobre as ações do Conselho e participar das decisões
            que impactam nosso bairro.
          </p>
          <Link href="/cadastro">
            <Button size="lg" variant="secondary" className="text-lg px-10 py-7 shadow-2xl hover:shadow-3xl hover:scale-105 transition-all">
              Cadastrar Agora
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
