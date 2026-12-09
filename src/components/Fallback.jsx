import skolarLogo from '../assets/skolar-logo.png'
import React from 'react'

export default function Fallback() {
  return (
    <div className="flex items-center justify-center h-screen w-screen bg-white">
      <img src={skolarLogo} alt="Skolar Logo" className="w-70 h-auto" />
    </div>
  )
}
