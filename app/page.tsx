"use client"

import { useDevice } from "@/context/deviceContext"
import CreatureGame from "@/components/CreatureGame/CreatureGame"
import { DayPhaseProvider } from "@/context/dayCycleContext"
import { AIConfigProvider } from "@/context/aiConfigContext"

export default function Home() {
  const { isReady } = useDevice()

  if (!isReady) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          backdropFilter: "blur(10px)",
          zIndex: 10000,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: "64px",
              animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            }}
          >
            🌟
          </div>
          <p
            style={{
              color: "rgba(255, 255, 255, 0.9)",
              fontSize: "16px",
              marginTop: "16px",
              fontFamily: "monospace",
              fontWeight: "bold",
            }}
          >
            Loading Slime-chan...
          </p>
        </div>
      </div>
    )
  }

  return (
    <AIConfigProvider>
      <DayPhaseProvider>
        <CreatureGame />
      </DayPhaseProvider>
    </AIConfigProvider>
  )
}
