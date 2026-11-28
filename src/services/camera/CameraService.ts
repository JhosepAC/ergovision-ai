export interface CameraDeviceInfo {
  deviceId: string
  label: string
}

export class CameraServiceError extends Error {
  readonly code:
    | 'UNSUPPORTED'
    | 'PERMISSION_DENIED'
    | 'NOT_FOUND'
    | 'IN_USE'
    | 'UNKNOWN'

  constructor(
    code: CameraServiceError['code'],
    message: string
  ) {
    super(message)
    this.name = 'CameraServiceError'
    this.code = code
  }
}

export class CameraService {
  static isSupported(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia)
    )
  }

  static async listVideoDevices(): Promise<CameraDeviceInfo[]> {
    if (!this.isSupported() || !navigator.mediaDevices.enumerateDevices) {
      return []
    }
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices
      .filter((device) => device.kind === 'videoinput')
      .map((device, index) => ({
        deviceId: device.deviceId,
        label: device.label || `Cámara ${index + 1}`,
      }))
  }

  static async startStream(deviceId?: string): Promise<MediaStream> {
    if (!this.isSupported()) {
      throw new CameraServiceError(
        'UNSUPPORTED',
        'Tu navegador no soporta acceso a la cámara web.'
      )
    }

    const videoConstraints: MediaTrackConstraints = {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30, max: 30 },
    }

    if (deviceId) {
      videoConstraints.deviceId = { exact: deviceId }
    } else {
      videoConstraints.facingMode = 'user'
    }

    try {
      return await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      })
    } catch (err) {
      throw this.mapMediaError(err)
    }
  }

  static stopStream(stream: MediaStream | null): void {
    if (!stream) return
    for (const track of stream.getTracks()) {
      track.stop()
    }
  }

  static mapMediaError(error: unknown): CameraServiceError {
    if (error instanceof CameraServiceError) {
      return error
    }
    const domErr = error as { name?: string; message?: string } | undefined
    const name = domErr?.name ?? ''

    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return new CameraServiceError(
        'PERMISSION_DENIED',
        'Permiso de cámara denegado. Habilita el acceso en tu navegador e inténtalo de nuevo.'
      )
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return new CameraServiceError(
        'NOT_FOUND',
        'No se encontró ninguna cámara disponible en este dispositivo.'
      )
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return new CameraServiceError(
        'IN_USE',
        'La cámara está siendo utilizada por otra aplicación. Ciérrala e inténtalo de nuevo.'
      )
    }
    if (name === 'OverconstrainedError') {
      return new CameraServiceError(
        'NOT_FOUND',
        'La cámara seleccionada no está disponible. Prueba seleccionando otra cámara.'
      )
    }

    return new CameraServiceError(
      'UNKNOWN',
      'No se pudo iniciar la cámara. Verifica tu dispositivo y permisos.'
    )
  }
}
