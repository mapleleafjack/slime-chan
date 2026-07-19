"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type DeviceContextType = {
  deviceId: string
  isReady: boolean
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined)

const DEVICE_ID_KEY = "slime-chan-device-id"

function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return ""
  
  let deviceId = localStorage.getItem(DEVICE_ID_KEY)
  if (!deviceId) {
    deviceId = crypto.randomUUID()
    localStorage.setItem(DEVICE_ID_KEY, deviceId)
  }
  return deviceId
}

export const DeviceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deviceId, setDeviceId] = useState("")
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const id = getOrCreateDeviceId()
    setDeviceId(id)
    setIsReady(true)
  }, [])

  return (
    <DeviceContext.Provider value={{ deviceId, isReady }}>
      {children}
    </DeviceContext.Provider>
  )
}

export function useDevice(): DeviceContextType {
  const context = useContext(DeviceContext)
  if (context === undefined) {
    throw new Error("useDevice must be used within a DeviceProvider")
  }
  return context
}
