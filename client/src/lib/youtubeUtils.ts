/**
 * Extrai o ID do vídeo de uma URL do YouTube
 * Suporta formatos:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    
    // youtube.com/watch?v=VIDEO_ID
    if (urlObj.hostname.includes('youtube.com') && urlObj.pathname === '/watch') {
      return urlObj.searchParams.get('v');
    }
    
    // youtu.be/VIDEO_ID
    if (urlObj.hostname === 'youtu.be') {
      return urlObj.pathname.slice(1);
    }
    
    // youtube.com/embed/VIDEO_ID ou youtube.com/shorts/VIDEO_ID
    if (urlObj.hostname.includes('youtube.com')) {
      const match = urlObj.pathname.match(/\/(embed|shorts)\/([^/?]+)/);
      if (match) return match[2];
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Gera URL de embed do YouTube a partir de uma URL de vídeo
 */
export function getYouTubeEmbedUrl(videoUrl: string): string | undefined {
  const videoId = getYouTubeVideoId(videoUrl);
  if (!videoId) return undefined;
  
  return `https://www.youtube.com/embed/${videoId}`;
}
