import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from './Firebase.js'
import { CONTACT_CONFIG } from '../contact.js'

// Turns a Google Drive share link into a direct image link
export function toImageUrl(link = '') {
  const trimmed = String(link).trim()
  if (!trimmed) return ''
  const match = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/)
  return match ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1600` : trimmed
}

// Allows only http:// or https:// links
export function toSafeHttpUrl(link = '') {
  const trimmed = String(link).trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

// Builds a safe tel: link from any formatted phone string
export function toTelHref(phone = '') {
  const cleaned = String(phone).trim().replace(/[^\d+]/g, '')
  return cleaned ? `tel:${cleaned}` : ''
}

// Normalizes Indian/international numbers to digits for wa.me links
export function toWhatsAppNumber(phone = '') {
  const digits = String(phone).replace(/\D/g, '')
  if (!digits) return ''
  if (digits.length === 10) return `91${digits}`
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`
  return digits
}

export default function useSettings() {
  const [settings, setSettings] = useState({
    images: [],
    phone: CONTACT_CONFIG.phoneDisplay,
    instagram: CONTACT_CONFIG.instagramUrl
  })

  useEffect(() => {
    return onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (!snap.exists()) return
        const data = snap.data() || {}

        const images = Array.isArray(data.images)
          ? data.images.map(toImageUrl).map(toSafeHttpUrl).filter(Boolean)
          : []

        const phone =
          typeof data.phone === 'string' && data.phone.trim()
            ? data.phone.trim()
            : CONTACT_CONFIG.phoneDisplay

        // If admin explicitly saves an empty string for instagram, keep it hidden
        const instagram = Object.prototype.hasOwnProperty.call(data, 'instagram')
          ? (typeof data.instagram === 'string' ? data.instagram.trim() : '')
          : CONTACT_CONFIG.instagramUrl

        setSettings({ images, phone, instagram })
      },
      (error) => console.error('Could not load settings:', error)
    )
  }, [])

  return settings
}
