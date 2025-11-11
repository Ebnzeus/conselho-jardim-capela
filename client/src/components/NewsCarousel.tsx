import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getProxiedImageUrl } from "@/lib/imageProxy";

interface NewsItem {
  id: number;
  title: string;
  summary?: string | null;
  coverImage?: string | null;
  publishedAt?: Date | null;
}

interface NewsCarouselProps {
  news: NewsItem[];
}

export function NewsCarousel({ news }: NewsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (news.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % news.length);
    }, 5000); // Muda a cada 5 segundos

    return () => clearInterval(interval);
  }, [news.length]);

  if (news.length === 0) {
    return null; // Não mostrar se não houver notícias
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + news.length) % news.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % news.length);
  };

  const currentNews = news[currentIndex];

  return (
    <div className="relative w-full">
      <Card className="overflow-hidden">
        <div className="relative h-96 bg-gradient-to-r from-primary/10 to-primary/5">
          {currentNews.coverImage && (
            <img
              src={getProxiedImageUrl(currentNews.coverImage)}
              alt={currentNews.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <h2 className="text-3xl font-bold mb-2">{currentNews.title}</h2>
            {currentNews.summary && (
              <p className="text-lg text-gray-200 line-clamp-2">{currentNews.summary}</p>
            )}
            {currentNews.publishedAt && (
              <p className="text-sm text-gray-300 mt-2">
                {new Date(currentNews.publishedAt).toLocaleDateString("pt-BR")}
              </p>
            )}
          </div>
        </div>
      </Card>

      {news.length > 1 && (
        <>
          <Button
            variant="outline"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white"
            onClick={goToNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Indicadores */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {news.map((_, index) => (
              <button
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex ? "bg-white w-8" : "bg-white/50"
                }`}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
