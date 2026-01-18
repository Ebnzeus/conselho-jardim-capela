import cron from "node-cron";
import { runNewsAggregator } from "./newsAggregator";

/**
 * Sistema de agendamento automático para agregação de notícias
 * Executa a cada 6 horas para manter o conteúdo atualizado
 */

let scheduledTask: ReturnType<typeof cron.schedule> | null = null;

/**
 * Inicia o agendamento automático do agregador de notícias
 * Executa a cada 6 horas (0:00, 6:00, 12:00, 18:00)
 */
export function startNewsAggregatorScheduler(): void {
  // Se já existe um agendamento, cancelar
  if (scheduledTask) {
    console.log("[News Scheduler] Stopping existing scheduler...");
    scheduledTask.stop();
  }

  // Agendar para executar a cada 6 horas
  // Cron expression: "0 */6 * * *" = minuto 0 de cada 6 horas
  scheduledTask = cron.schedule("0 */6 * * *", async () => {
    console.log("[News Scheduler] Starting scheduled news aggregation...");
    
    try {
      const result = await runNewsAggregator();
      
      console.log(`[News Scheduler] Aggregation completed:`, {
        success: result.success,
        newsFound: result.newsFound,
        newsAdded: result.newsAdded,
      });
    } catch (error: any) {
      console.error("[News Scheduler] Error during scheduled aggregation:", error.message);
    }
  });

  console.log("[News Scheduler] Scheduler started - will run every 6 hours (0:00, 6:00, 12:00, 18:00)");
}

/**
 * Para o agendamento automático
 */
export function stopNewsAggregatorScheduler(): void {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    console.log("[News Scheduler] Scheduler stopped");
  }
}

/**
 * Verifica se o agendamento está ativo
 */
export function isSchedulerActive(): boolean {
  return scheduledTask !== null;
}

/**
 * Executa o agregador manualmente (fora do agendamento)
 */
export async function runAggregatorManually(): Promise<void> {
  console.log("[News Scheduler] Running aggregator manually...");
  
  try {
    const result = await runNewsAggregator();
    
    console.log(`[News Scheduler] Manual aggregation completed:`, {
      success: result.success,
      newsFound: result.newsFound,
      newsAdded: result.newsAdded,
    });
  } catch (error: any) {
    console.error("[News Scheduler] Error during manual aggregation:", error.message);
    throw error;
  }
}
