import React, { useState, useRef } from 'react'
import {
  X,
  Upload,
  MapPin,
  Tag,
  Phone,
  FileText,
  Zap,
  ImagePlus,
  User,
  AlertTriangle
} from 'lucide-react'

import { createPost, getSuggestions } from '../api'
import { useToast } from '../context/ToastContext'
import { CATEGORIES } from '../utils/helpers'

const TRANSLATIONS = {
  en: {
    title: 'Report an Item',
    subtitle: 'Help reunite lost items with owners',
    lost: '🔴 I Lost Something',
    found: '🟢 I Found Something',
    itemName: 'Item Name',
    category: 'Category',
    location: 'Location',
    description: 'Description',
    contact: 'Contact',
    author: 'Your Name',
    photo: 'Photo',
    urgent: 'Mark as Urgent',
    urgentSub: 'Higher visibility',
    submit: (t) => `📢 Post ${t === 'lost' ? 'Lost' : 'Found'} Item`,
    posting: 'Posting...',
    dupWarn: 'Similar item already exists!',
  },

  ta: {
    title: 'ஒரு பொருளை பதிவிடவும்',
    subtitle: 'தொலைந்த பொருட்களை மீண்டும் இணைக்க உதவுங்கள்',
    lost: '🔴 நான் இழந்தேன்',
    found: '🟢 நான் கண்டுபிடித்தேன்',
    itemName: 'பொருளின் பெயர்',
    category: 'வகை',
    location: 'இடம்',
    description: 'விளக்கம்',
    contact: 'தொடர்பு',
    author: 'உங்கள் பெயர்',
    photo: 'புகைப்படம்',
    urgent: 'அவசரமாக குறிக்கவும்',
    urgentSub: 'அதிக முன்னுரிமை',
    submit: (t) => `📢 ${t === 'lost' ? 'தொலைந்த' : 'கண்டுபிடித்த'} பொருளை பதிவிடவும்`,
    posting: 'பதிவிடுகிறது...',
    dupWarn: 'இதே போன்ற பதிவு ஏற்கனவே உள்ளது!',
  }
}

export default function PostForm({
  onPostCreated,
  onClose,
  lang = 'en'
}) {

  const { addToast } = useToast()

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en

  const fileRef = useRef(null)

  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)

  const [dupPost, setDupPost] = useState(null)

  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestionField, setSuggestionField] = useState(null)

  const [form, setForm] = useState({
    type: 'lost',
    itemName: '',
    category: 'Others',
    location: '',
    description: '',
    contact: '',
    authorName: '',
    isUrgent: false,
    image: null,
  })

  const set = (k, v) => {
    setForm((f) => ({
      ...f,
      [k]: v
    }))
  }

  const handleFile = (e) => {

    const file = e.target.files[0]

    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      addToast('Image must be below 5MB', 'error')
      return
    }

    set('image', file)

    const reader = new FileReader()

    reader.onload = (ev) => {
      setPreview(ev.target.result)
    }

    reader.readAsDataURL(file)
  }

  const fetchSuggestionData = async (q, field) => {

    if (q.length < 2) {
      setSuggestions([])
      return
    }

    try {

      const res = await getSuggestions(q)

      setSuggestions(res.data)
      setSuggestionField(field)
      setShowSuggestions(true)

    } catch (err) {
      console.log(err)
    }
  }

  const validate = () => {

    if (!form.itemName.trim()) {
      addToast('Item name is required', 'error')
      return false
    }

    if (!form.location.trim()) {
      addToast('Location is required', 'error')
      return false
    }

    if (!form.contact.trim()) {
      addToast('Contact is required', 'error')
      return false
    }

    return true
  }

  const handleSubmit = async (force = false) => {

    if (!validate()) return

    setLoading(true)

    try {

      const fd = new FormData()

      Object.entries(form).forEach(([k, v]) => {

        if (k === 'image') {

          if (v) {
            fd.append('image', v)
          }

        } else {

          fd.append(k, String(v))
        }
      })

      const response = await createPost(fd)

      if (response.data.duplicate && !force) {

        setDupPost(response.data.existingPost)
        setLoading(false)
        return
      }

      addToast('Post created successfully!', 'success')

      if (onPostCreated) {
        onPostCreated(response.data.post)
      }

      if (onClose) {
        onClose()
      }

    } catch (err) {

      console.log("FULL ERROR:", err)

      if (err.response) {
        addToast(err.response.data.error || 'Server error', 'error')
      }

      else if (err.request) {
        addToast('Backend not responding on port 5000', 'error')
      }

      else {
        addToast(err.message, 'error')
      }

    } finally {
      setLoading(false)
    }
  }

  return (
  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-10">

      <div className="glass rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">

        {/* HEADER */}
        <div className="sticky top-0 glass rounded-t-3xl px-6 py-4 border-b flex items-center justify-between">

          <div>
            <h2 className="font-bold text-2xl text-white">
              {t.title}
            </h2>

            <p className="text-sm text-gray-400">
              {t.subtitle}
            </p>
          </div>

          <button onClick={onClose}>
            <X className="text-white" />
          </button>
        </div>

        <div className="p-6 space-y-5">

          {/* DUPLICATE WARNING */}
          {dupPost && (
            <div className="p-4 rounded-2xl border border-yellow-500 bg-yellow-500/10">

              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="text-yellow-400" size={18} />

                <p className="text-yellow-300 font-semibold">
                  {t.dupWarn}
                </p>
              </div>

              <p className="text-sm text-gray-300 mb-4">
                Existing: {dupPost.itemName} at {dupPost.location}
              </p>

              <div className="flex gap-3">

                <button
                  onClick={() => setDupPost(null)}
                  className="flex-1 py-2 rounded-xl bg-gray-700 text-white"
                >
                  Cancel
                </button>

                <button
                  onClick={() => {
                    setDupPost(null)
                    handleSubmit(true)
                  }}
                  className="flex-1 py-2 rounded-xl bg-yellow-500 text-white"
                >
                  Post Anyway
                </button>

              </div>

            </div>
          )}

          {/* TYPE */}
          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() => set('type', 'lost')}
              className={`p-4 rounded-xl font-bold ${
                form.type === 'lost'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-800 text-gray-300'
              }`}
            >
              {t.lost}
            </button>

            <button
              type="button"
              onClick={() => set('type', 'found')}
              className={`p-4 rounded-xl font-bold ${
                form.type === 'found'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-800 text-gray-300'
              }`}
            >
              {t.found}
            </button>

          </div>

          {/* ITEM NAME */}
          <div className="relative">

            <label className="text-white text-sm flex items-center gap-2 mb-2">
              <Tag size={14} />
              {t.itemName}
            </label>

            <input
              className="w-full p-4 rounded-xl bg-gray-900 text-white"
              placeholder="Enter item name"
              value={form.itemName}
              onChange={(e) => {
                set('itemName', e.target.value)
                fetchSuggestionData(e.target.value, 'itemName')
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />

            {showSuggestions &&
              suggestionField === 'itemName' &&
              suggestions.length > 0 && (

              <div className="absolute left-0 right-0 mt-1 bg-gray-900 rounded-xl overflow-hidden z-20">

                {suggestions.map((s, i) => (

                  <button
                    key={i}
                    onMouseDown={() => {
                      set('itemName', s)
                      setShowSuggestions(false)
                    }}
                    className="w-full px-4 py-3 text-left text-white hover:bg-gray-700"
                  >
                    {s}
                  </button>

                ))}

              </div>
            )}

          </div>

          {/* CATEGORY */}
          <div>

            <label className="text-white text-sm mb-2 block">
              {t.category}
            </label>

            <select
              className="w-full p-4 rounded-xl bg-gray-900 text-white"
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
            >

              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}

            </select>

          </div>

          {/* LOCATION */}
          <div className="relative">

            <label className="text-white text-sm flex items-center gap-2 mb-2">
              <MapPin size={14} />
              {t.location}
            </label>

            <input
              className="w-full p-4 rounded-xl bg-gray-900 text-white"
              placeholder="Enter location"
              value={form.location}
              onChange={(e) => {
                set('location', e.target.value)
                fetchSuggestionData(e.target.value, 'location')
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />

            {showSuggestions &&
              suggestionField === 'location' &&
              suggestions.length > 0 && (

              <div className="absolute left-0 right-0 mt-1 bg-gray-900 rounded-xl overflow-hidden z-20">

                {suggestions.map((s, i) => (

                  <button
                    key={i}
                    onMouseDown={() => {
                      set('location', s)
                      setShowSuggestions(false)
                    }}
                    className="w-full px-4 py-3 text-left text-white hover:bg-gray-700"
                  >
                    📍 {s}
                  </button>

                ))}

              </div>
            )}

          </div>

          {/* DESCRIPTION */}
          <div>

            <label className="text-white text-sm flex items-center gap-2 mb-2">
              <FileText size={14} />
              {t.description}
            </label>

            <textarea
              rows={4}
              className="w-full p-4 rounded-xl bg-gray-900 text-white"
              placeholder="Describe item"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />

          </div>

          {/* CONTACT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="text-white text-sm flex items-center gap-2 mb-2">
                <Phone size={14} />
                {t.contact}
              </label>

              <input
                className="w-full p-4 rounded-xl bg-gray-900 text-white"
                placeholder="Phone number"
                value={form.contact}
                onChange={(e) => set('contact', e.target.value)}
              />

            </div>

            <div>

              <label className="text-white text-sm flex items-center gap-2 mb-2">
                <User size={14} />
                {t.author}
              </label>

              <input
                className="w-full p-4 rounded-xl bg-gray-900 text-white"
                placeholder="Your name"
                value={form.authorName}
                onChange={(e) => set('authorName', e.target.value)}
              />

            </div>

          </div>

          {/* IMAGE */}
          <div>

            <label className="text-white text-sm flex items-center gap-2 mb-2">
              <ImagePlus size={14} />
              {t.photo}
            </label>

            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-700 rounded-2xl p-8 text-center cursor-pointer"
            >

              {preview ? (

                <img
                  src={preview}
                  alt="preview"
                  className="mx-auto max-h-48 rounded-xl"
                />

              ) : (

                <div className="space-y-2">
                  <Upload className="mx-auto text-gray-500" />

                  <p className="text-gray-400">
                    Click to upload image
                  </p>
                </div>

              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
              />

            </div>

          </div>

          {/* URGENT */}
          <div className="flex items-center justify-between bg-yellow-500/10 p-4 rounded-xl">

            <div>

              <p className="text-yellow-400 font-semibold">
                {t.urgent}
              </p>

              <p className="text-xs text-yellow-200">
                {t.urgentSub}
              </p>

            </div>

            <button
              type="button"
              onClick={() => set('isUrgent', !form.isUrgent)}
              className={`w-14 h-7 rounded-full ${
                form.isUrgent
                  ? 'bg-yellow-500'
                  : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition-all ${
                  form.isUrgent
                    ? 'translate-x-7'
                    : 'translate-x-1'
                }`}
              />
            </button>

          </div>

          {/* SUBMIT */}
          <button
            onClick={() => handleSubmit(false)}
            disabled={loading}
            className={`w-full p-4 rounded-2xl font-bold text-white ${
              form.type === 'lost'
                ? 'bg-red-500'
                : 'bg-green-500'
            }`}
          >
            {loading
              ? t.posting
              : t.submit(form.type)}
          </button>

        </div>
      </div>
    </div>
  )
}