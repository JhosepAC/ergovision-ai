import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCamera } from '@/hooks/useCamera'
import { CameraService } from '@/services/camera/CameraService'

describe('CameraService & useCamera', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('maps permission denied errors clearly', () => {
    const err = CameraService.mapMediaError({ name: 'NotAllowedError' })
    expect(err.code).toBe('PERMISSION_DENIED')
    expect(err.message).toContain('Permiso de cámara denegado')
  })

  it('manages camera lifecycle states without requesting permission on mount', async () => {
    const stopTrack = vi.fn()
    const mockStream = {
      getTracks: () => [{ stop: stopTrack }],
    } as unknown as MediaStream

    const getUserMedia = vi.fn().mockResolvedValue(mockStream)
    const enumerateDevices = vi
      .fn()
      .mockResolvedValue([
        { kind: 'videoinput', deviceId: 'cam-1', label: 'Webcam HD' },
      ])

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia, enumerateDevices },
    })

    const { result } = renderHook(() => useCamera())
    expect(result.current.status).toBe('idle')
    expect(getUserMedia).not.toHaveBeenCalled()

    await act(async () => {
      const ok = await result.current.startCamera()
      expect(ok).toBe(true)
    })
    expect(result.current.status).toBe('active')

    act(() => {
      result.current.pauseAnalysis()
    })
    expect(result.current.status).toBe('paused')

    act(() => {
      result.current.resumeAnalysis()
    })
    expect(result.current.status).toBe('active')

    act(() => {
      result.current.stopCamera()
    })
    expect(result.current.status).toBe('stopped')
    expect(stopTrack).toHaveBeenCalledTimes(1)
  })

  it('sets error state when getUserMedia rejects with NotAllowedError', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue({ name: 'NotAllowedError' }),
        enumerateDevices: vi.fn().mockResolvedValue([]),
      },
    })

    const { result } = renderHook(() => useCamera())
    await act(async () => {
      const ok = await result.current.startCamera()
      expect(ok).toBe(false)
    })

    expect(result.current.status).toBe('error')
    expect(result.current.error).toContain('Permiso de cámara denegado')
  })
})
