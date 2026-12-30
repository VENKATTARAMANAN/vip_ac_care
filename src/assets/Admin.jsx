
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './Firebase.js'
import { toImageUrl, toSafeHttpUrl } from './UseSettings.js'
import '../App.css'

// ADMIN EMAIL
const ADMIN_EMAILS = ['vipaccare@gmail.com']
const ALLOWED_EMAILS = ADMIN_EMAILS.map((email) => email.trim().toLowerCase())

// CLOUDINARY CONFIGURATION
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

function isAllowedAdmin(user) {
  return Boolean(
    user?.email &&
    ALLOWED_EMAILS.includes(user.email.trim().toLowerCase())
  )
}

function formatFirestoreError(err, action) {
  const code = err?.code || 'unknown'

  const message =
    typeof err?.message === 'string' && err.message.trim()
      ? ` — ${err.message.trim()}`
      : ''

  const hints = {
    'permission-denied':
      'Check that Firestore Rules are published and match your exact admin email.',
    unavailable:
      'Check your internet connection and pause any ad-blocker or VPN blocking firestore.googleapis.com.',
    'not-found':
      'Confirm the (default) Firestore database exists in this Firebase project.',
    'failed-precondition':
      'Confirm the (default) Firestore database is in Native mode.',
    unauthenticated:
      'Your login session expired. Log out and sign in again.'
  }

  const hint = hints[code] ? ` ${hints[code]}` : ''

  return `${action} (${code})${message}${hint}`
}

// ADMIN LOGIN
function Login({ initialError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const login = async (e) => {
    e.preventDefault()

    setError('')
    setSubmitting(true)

    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      if (!isAllowedAdmin(cred.user)) {
        await signOut(auth)
        setError('Access denied. This email is not authorised as admin.')
      }
    } catch (err) {
      console.error('Firebase login error:', err)

      const code = err?.code || 'unknown'

      setError(
        `Login failed (${code}). Check your email, password, and Firebase Authorized domains.`
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="booking-form" onSubmit={login}>
      <h2 className="section-title">Admin login</h2>

      <div className="form-group">
        <label htmlFor="admin-email">Email</label>

        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="admin-password">Password</label>

        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {(error || initialError) && (
        <p role="alert" className="admin-error">
          {error || initialError}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-full"
        disabled={submitting}
      >
        {submitting ? 'Logging in...' : 'Log in'}
      </button>
    </form>
  )
}

// ADMIN PANEL
function Panel({ user }) {
  const nextId = useRef(4)
  const mountedRef = useRef(true)
  const requestIdRef = useRef(0)

  const [images, setImages] = useState([
    { id: 1, url: '' },
    { id: 2, url: '' },
    { id: 3, url: '' }
  ])

  const [phone, setPhone] = useState('')
  const [instagram, setInstagram] = useState('')

  const [status, setStatus] = useState('Loading...')
  const [statusType, setStatusType] = useState('info')

  const [loaded, setLoaded] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingId, setUploadingId] = useState(null)

  const makeRow = (url = '') => ({
    id: nextId.current++,
    url
  })

  // LOAD FIREBASE SETTINGS
  const loadSettings = useCallback(async () => {
    const reqId = ++requestIdRef.current

    setLoadFailed(false)
    setLoaded(false)
    setStatusType('info')
    setStatus('Loading...')

    try {
      const snap = await getDoc(doc(db, 'settings', 'site'))

      if (!mountedRef.current || reqId !== requestIdRef.current) return

      const data = snap.data() || {}

      if (Array.isArray(data.images) && data.images.length) {
        setImages(data.images.map((url) => makeRow(url)))
      }

      setPhone(typeof data.phone === 'string' ? data.phone : '')
      setInstagram(typeof data.instagram === 'string' ? data.instagram : '')

      setLoaded(true)
      setStatus('')
    } catch (err) {
      console.error('Firestore load error:', err)

      if (!mountedRef.current || reqId !== requestIdRef.current) return

      setLoadFailed(true)
      setStatusType('error')
      setStatus(formatFirestoreError(err, 'Could not load settings'))
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true

    loadSettings()

    return () => {
      mountedRef.current = false
    }
  }, [loadSettings])

  // CHANGE IMAGE URL
  const changeImage = (id, url) => {
    setImages((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, url } : item
      )
    )
  }

  // CLOUDINARY IMAGE UPLOAD
  const uploadImage = async (id, event) => {
    const file = event.target.files?.[0]
    const inputElement = event.target

    if (!file) return

    // Check Cloudinary configuration
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      setStatusType('error')
      setStatus(
        'Cloudinary configuration missing. Check your .env file.'
      )
      inputElement.value = ''
      return
    }

    // Validate image type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setStatusType('error')
      setStatus('Only JPG, JPEG, PNG and WebP images are allowed.')
      inputElement.value = ''
      return
    }

    // Maximum file size: 10 MB
    if (file.size > 10 * 1024 * 1024) {
      setStatusType('error')
      setStatus('Image size must be less than 10 MB.')
      inputElement.value = ''
      return
    }

    setUploadingId(id)
    setStatusType('info')
    setStatus('Uploading image to Cloudinary...')

    try {
      const formData = new FormData()

      formData.append('file', file)
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      formData.append('folder', 'vipaccare')

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result?.error?.message || 'Cloudinary upload failed.'
        )
      }

      if (!result.secure_url) {
        throw new Error('Cloudinary did not return an image URL.')
      }

      if (!mountedRef.current) return

      // Save uploaded image URL in React state
      changeImage(id, result.secure_url)

      setStatusType('success')
      setStatus(
        'Image uploaded successfully! Click Save changes to publish it on your website.'
      )

    } catch (err) {
      console.error('Cloudinary upload error:', err)

      if (!mountedRef.current) return

      setStatusType('error')
      setStatus(`Image upload failed: ${err.message}`)

    } finally {
      inputElement.value = ''

      if (mountedRef.current) {
        setUploadingId(null)
      }
    }
  }

  // REMOVE IMAGE FROM WEBSITE SETTINGS
  // This does NOT delete the image from Cloudinary.
  const removeImage = (id) => {
    setImages((prev) =>
      prev.filter((item) => item.id !== id)
    )

    setStatusType('info')
    setStatus(
      'Image removed from the list. Click Save changes to update your website. Cloudinary image will remain in your account.'
    )
  }

  // ADD IMAGE ROW
  const addImage = () => {
    setImages((prev) => [...prev, makeRow('')])
  }

  // SAVE SETTINGS TO FIREBASE
  const save = async (e) => {
    e.preventDefault()

    if (uploadingId !== null) {
      setStatusType('error')
      setStatus('Please wait until the image upload finishes.')
      return
    }

    const cleanPhone = phone.trim()
    const cleanInsta = instagram.trim()

    if (cleanInsta && !toSafeHttpUrl(cleanInsta)) {
      setStatusType('error')
      setStatus('Instagram link must start with https:// or http://')
      return
    }

    const cleanImages = images
      .map((item) => toSafeHttpUrl(toImageUrl(item.url)))
      .filter(Boolean)

    setSaving(true)
    setStatusType('info')
    setStatus('Saving...')

    try {
      await setDoc(
        doc(db, 'settings', 'site'),
        {
          images: cleanImages,
          phone: cleanPhone,
          instagram: cleanInsta
        },
        { merge: true }
      )

      setPhone(cleanPhone)
      setInstagram(cleanInsta)

      setStatusType('success')
      setStatus('Saved. Your website is updated live.')

    } catch (err) {
      console.error('Firestore save error:', err)

      setStatusType('error')
      setStatus(formatFirestoreError(err, 'Save failed'))

    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="booking-form" onSubmit={save}>
      <h2 className="section-title">Website settings</h2>

      <p className="admin-meta">
        Signed in as {user.email}
      </p>

      {/* IMAGE MANAGEMENT */}
      <h3>Website Images</h3>

      {images.map((item, idx) => {
        const previewUrl = toSafeHttpUrl(toImageUrl(item.url))

        return (
          <div
            className="form-group admin-image-row"
            key={item.id}
          >
            <label>
              Image {idx + 1}
            </label>

            {/* CLOUDINARY FILE UPLOAD */}
            <label htmlFor={`upload-${item.id}`}>
              Upload image from your device
            </label>

            <input
              id={`upload-${item.id}`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploadingId !== null || saving}
              onChange={(e) => uploadImage(item.id, e)}
            />

            {/* IMAGE PREVIEW */}
            {previewUrl && (
              <img
                src={previewUrl}
                alt={`VIPACCARE image ${idx + 1}`}
                className="admin-preview"
              />
            )}

            {/* OPTIONAL MANUAL URL */}
            <label htmlFor={`img-${item.id}`}>
              Or enter an image URL
            </label>

            <input
              id={`img-${item.id}`}
              type="url"
              value={item.url}
              placeholder="https://..."
              onChange={(e) => changeImage(item.id, e.target.value)}
            />

            {/* REMOVE IMAGE */}
            <button
              type="button"
              className="admin-btn-danger"
              disabled={uploadingId === item.id || saving}
              onClick={() => removeImage(item.id)}
            >
              Remove
            </button>
          </div>
        )
      })}

      <div className="admin-actions">
        <button
          type="button"
          className="admin-btn-secondary"
          onClick={addImage}
          disabled={uploadingId !== null || saving}
        >
          + Add image
        </button>
      </div>

      {/* PHONE NUMBER */}
      <div className="form-group">
        <label htmlFor="admin-phone">
          Mobile / WhatsApp number *
        </label>

        <input
          id="admin-phone"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+919876543210"
        />
      </div>

      {/* INSTAGRAM */}
      <div className="form-group">
        <label htmlFor="admin-insta">
          Instagram link (leave empty to hide)
        </label>

        <input
          id="admin-insta"
          type="url"
          value={instagram}
          onChange={(e) => setInstagram(e.target.value)}
          placeholder="https://www.instagram.com/yourpage/"
        />
      </div>

      {/* STATUS MESSAGE */}
      {status && (
        <p
          role="status"
          className={
            statusType === 'error'
              ? 'admin-error'
              : statusType === 'success'
                ? 'success-msg'
                : 'admin-status'
          }
        >
          {status}
        </p>
      )}

      {/* RETRY */}
      {loadFailed && (
        <div className="admin-actions">
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={loadSettings}
          >
            Retry loading settings
          </button>
        </div>
      )}

      {/* SAVE */}
      <button
        type="submit"
        className="btn btn-primary btn-full"
        disabled={!loaded || saving || uploadingId !== null}
      >
        {saving ? 'Saving...' : 'Save changes'}
      </button>

      {/* LOGOUT */}
      <div className="admin-actions admin-logout-wrap">
        <button
          type="button"
          className="admin-btn-secondary"
          onClick={() => signOut(auth)}
        >
          Log out
        </button>
      </div>
    </form>
  )
}

// MAIN ADMIN COMPONENT
export default function Admin() {
  const [user, setUser] = useState(undefined)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !isAllowedAdmin(currentUser)) {
        setAuthError(
          'Access denied. This email is not authorised as admin.'
        )

        setUser(null)

        await signOut(auth)
        return
      }

      if (currentUser) {
        setAuthError('')
      }

      setUser(currentUser)
    })
  }, [])

  return (
    <section className="section booking admin-section">
      <div className="container">
        {user === undefined ? (
          <p className="admin-status">Loading...</p>
        ) : user ? (
          <Panel user={user} />
        ) : (
          <Login initialError={authError} />
        )}
      </div>
    </section>
  )
}
