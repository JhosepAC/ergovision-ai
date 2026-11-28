import type {
  PostureAnalysisResult,
  PostureStatus,
  Recommendation,
} from '@/types/posture'

export class RecommendationEngine {
  private lastEmittedAt = 0
  private lastStatus: PostureStatus | null = null
  private lastMessage = ''
  private readonly cooldownMs: number

  constructor(cooldownMs = 12000) {
    this.cooldownMs = cooldownMs
  }

  evaluate(
    analysis: PostureAnalysisResult,
    now = Date.now()
  ): Recommendation | null {
    const candidate = this.selectRecommendation(analysis)
    const statusChanged = analysis.status !== this.lastStatus
    const cooldownElapsed = now - this.lastEmittedAt >= this.cooldownMs

    // Avoid repetitive notifications for the same state within cooldown
    if (!statusChanged && !cooldownElapsed) {
      return null
    }
    if (!statusChanged && candidate.message === this.lastMessage && !cooldownElapsed) {
      return null
    }

    this.lastEmittedAt = now
    this.lastStatus = analysis.status
    this.lastMessage = candidate.message

    return {
      id: `${now}-${analysis.status}`,
      status: analysis.status,
      title: candidate.title,
      message: candidate.message,
      timestamp: now,
    }
  }

  reset(): void {
    this.lastEmittedAt = 0
    this.lastStatus = null
    this.lastMessage = ''
  }

  private selectRecommendation(analysis: PostureAnalysisResult): {
    title: string
    message: string
  } {
    const { status, metrics } = analysis

    if (status === 'UNKNOWN') {
      return {
        title: 'Visibilidad reducida',
        message:
          'No podemos detectar suficientes puntos corporales. Ajusta tu posición frente a la cámara.',
      }
    }

    if (status === 'GOOD') {
      return {
        title: 'Postura estable',
        message:
          'Tu postura parece estable. Continúa manteniendo una posición cómoda.',
      }
    }

    if (status === 'WARNING') {
      if (metrics.headTiltDeg >= 6) {
        return {
          title: 'Inclinación moderada',
          message:
            'Detectamos una inclinación moderada de cabeza. Intenta recuperar una posición neutral.',
        }
      }
      if (metrics.shoulderSymmetry < 82) {
        return {
          title: 'Simetría de hombros',
          message:
            'Notamos un ligero desnivel entre tus hombros. Relájalos y distribuye el peso de forma uniforme.',
        }
      }
      return {
        title: 'Ajuste ligero',
        message:
          'Tu cabeza se ha adelantado ligeramente respecto a tu referencia. Acerca la espalda al respaldo.',
      }
    }

    // POOR
    if (metrics.forwardHeadRatio >= 0.14) {
      return {
        title: 'Desviación hacia adelante',
        message:
          'Se detecta una desviación postural importante hacia adelante. Considera enderezar el torso y ajustar la altura de tu pantalla.',
      }
    }

    return {
      title: 'Desviación postural',
      message:
        'Se detecta una desviación postural importante. Considera ajustar tu posición y hacer una pausa breve.',
    }
  }
}
