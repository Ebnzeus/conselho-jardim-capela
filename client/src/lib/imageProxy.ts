/**
 * Converte uma URL de storage externa para uma URL de proxy local
 * Evita avisos de "site perigoso" do Chrome
 */
export function getProxiedImageUrl(originalUrl: string | null | undefined): string {
  if (!originalUrl) {
    return "";
  }

  // Se já for uma URL relativa ou local, retornar como está
  if (originalUrl.startsWith("/") || originalUrl.startsWith("data:")) {
    return originalUrl;
  }

  // Se for uma URL do storage do Manus, usar o proxy
  if (originalUrl.includes("forge.manus.ai") || originalUrl.includes("storage/download")) {
    return `/api/proxy/image?url=${encodeURIComponent(originalUrl)}`;
  }

  // Para outras URLs (YouTube, etc), retornar como está
  return originalUrl;
}
