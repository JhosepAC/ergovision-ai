import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CameraService,
  type CameraDeviceInfo,
} from '@/services/camera/CameraService'
import type { CameraStatus } from '@/types/posture'

interface UseCameraOptions {
  initialDeviceId?: string
}

export function useCamera(options: UseCameraOptions = {}) {
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [devices, setDevices] = useState<CameraDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(
    options.initialDeviceId ?? ''
  )
  const [error, setError] = useState<string | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const streamRef = useRef<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const refreshDevices = useCallback(async () => {
    try {
      const list = await CameraService.listVideoDevices()
      setDevices(list)
      if (!selectedDeviceId && list.length > 0) {
        setSelectedDeviceId(list[0].deviceId)
      }
      return list
    } catch {
      return []
    }
  }, [selectedDeviceId])

  const stopCamera = useCallback(() => {
    CameraService.stopStream(streamRef.current)
    streamRef.current = null
    setStream(null)
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setStatus('stopped')
    setError(null)
  }, [])

  const startCamera = useCallback(
    async (overrideDeviceId?: string) => {
      const targetDevice = overrideDeviceId ?? selectedDeviceId
      setStatus('requesting')
      setError(null)

      // Release any previous stream before opening a new one
      CameraService.stopStream(streamRef.current)
      streamRef.current = null

      try {
        const nextStream = await CameraService.startStream(
          targetDevice || undefined
        )
        streamRef.current = nextStream
        setStream(nextStream)

        if (videoRef.current) {
          videoRef.current.srcObject = nextStream
          await videoRef.current.play().catch(() => undefined)
        }

        // Refresh device labels now that permission was granted
        const updatedDevices = await CameraService.listVideoDevices()
        setDevices(updatedDevices)
        if (!targetDevice && updatedDevices.length > 0) {
          setSelectedDeviceId(updatedDevices[0].deviceId)
        }

        setStatus('active')
        return true
      } catch (err) {
        const mapped = CameraService.mapMediaError(err)
        setError(mapped.message)
        setStatus('error')
        setStream(null)
        return false
      }
    },
    [selectedDeviceId]
  )

  const pauseAnalysis = useCallback(() => {
    setStatus((prev) => (prev === 'active' ? 'paused' : prev))
  }, [])

  const resumeAnalysis = useCallback(() => {
    setStatus((prev) => (prev === 'paused' ? 'active' : prev))
  }, [])

  const selectDevice = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId)
      if (status === 'active' || status === 'paused') {
        await startCamera(deviceId)
      }
    },
    [startCamera, status]
  )

  // Attach stream whenever video element mounts
  useEffect(() => {
    if (videoRef.current && stream && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream
      void videoRef.current.play().catch(() => undefined)
    }
  }, [stream])

  // Release camera tracks on unmount
  useEffect(() => {
    return () => {
      CameraService.stopStream(streamRef.current)
      streamRef.current = null
    }
  }, [])

  return {
    status,
    devices,
    selectedDeviceId,
    error,
    stream,
    videoRef,
    startCamera,
    stopCamera,
    pauseAnalysis,
    resumeAnalysis,
    selectDevice,
    refreshDevices,
  }
}
