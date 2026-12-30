import { useEffect } from 'react'
import './CallNow.css'
import { toSafeHttpUrl, toTelHref, toWhatsAppNumber } from './UseSettings.js'

function CallNow({ phone, instagram, onClose }) {
  const telHref = toTelHref(phone)
  const waNumber = toWhatsAppNumber(phone)
  const instaHref = toSafeHttpUrl(instagram)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="contact-overlay" onClick={onClose}>
      <div className="contact-popup" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close contact popup">
          &times;
        </button>

        <h2>Get in Touch</h2>
        <p>We're here to help you!</p>

        {telHref && (
          <a href={telHref} className="contact-option call">
            <span>📞</span>
            <div>
              <strong>Call Us</strong>
              <small>{phone}</small>
            </div>
          </a>
        )}

        {waNumber && (
          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-option whatsapp"
          >
            <img src="/whatsapp_vector.svg" alt="WhatsApp" />
            <strong>WhatsApp</strong>
          </a>
        )}

        {instaHref && (
          <a
            href={instaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-option instagram"
          >
            <img src="/insta_vector.svg" alt="Instagram" />
            <strong>Instagram</strong>
          </a>
        )}
      </div>
    </div>
  )
}

export default CallNow
