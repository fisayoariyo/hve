'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePrototype } from '@/lib/prototype-state'
import { Upload } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveChip } from '@/components/hive/HiveChip'
import { HiveField } from '@/components/hive/HiveField'
import { Switch } from '@/components/ui/switch'

const releaseTypes = ['Single', 'EP', 'Album', 'Demo', 'Freestyle', 'Live recording', 'Instrumental', 'Acapella', 'Stems']
const accessOptions = ['Public', 'Fan Club', 'Inner Circle', 'Paid']

export default function NewReleasePage() {
  const router = useRouter()
  const { state, showToast, openModal } = usePrototype()
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [access, setAccess] = useState('Public')
  const [status, setStatus] = useState('')

  function chooseFile(next?: File) {
    if (!next) return
    if (!next.type.startsWith('audio/') && !/\.(mp3|wav|flac|m4a|ogg)$/i.test(next.name)) {
      setStatus('Choose an audio file.')
      return
    }
    setFile(next)
    setStatus('')
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Upload release</h1>
      <HiveCard>
        <form className="space-y-4" onSubmit={event => {
          event.preventDefault()
          if (state.x.guest) return openModal('account')
          if (state.x.offline) return setStatus('No internet connection. Release was not saved.')
          if (!file) return setStatus('Choose an audio file first.')
          const data = new FormData(event.currentTarget)
          const title = String(data.get('title') || '').trim()
          if (!title) return setStatus('Enter a track title.')
          try {
            const saved = JSON.parse(localStorage.getItem('nectrr-hive.created-releases.v1') || '[]')
            const next = [{ id: `demo-${Date.now()}`, title, artiste: 'Burna Wave', artisteSlug: 'burna-wave', coverArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 0, plays: 0, accessLevel: access === 'Inner Circle' ? 'inner-circle' : access === 'Fan Club' ? 'fan-club' : 'public', releaseDate: String(data.get('releaseDate') || new Date().toISOString().slice(0, 10)), releaseType: String(data.get('type') || 'Single'), fileName: file.name, downloads: data.get('downloads') === 'on', price: Number(data.get('price') || 0) }, ...saved]
            localStorage.setItem('nectrr-hive.created-releases.v1', JSON.stringify(next))
          } catch { return setStatus('Could not save this release in the preview.') }
          showToast('Release added to your demo catalogue.'); router.push('/dashboard/releases')
        }}>
          <div onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); chooseFile(event.dataTransfer.files[0]) }}>
            <input ref={fileInput} type="file" accept="audio/*,.flac,.wav" hidden onChange={event => chooseFile(event.target.files?.[0])} />
            <HiveButton type="button" variant="ghost" onClick={() => fileInput.current?.click()} className="h-auto min-h-[120px] w-full flex-col whitespace-normal rounded-card border-dashed border-line text-muted"><Upload />{file?.name ?? 'Drop audio file or tap to browse'}</HiveButton>
          </div>
          <HiveField label="Track title" name="title" required />
          <label className="block space-y-2 text-sm font-semibold"><span>Release type</span><select name="type" className="h-12 w-full rounded-input border border-line bg-surface px-3">{releaseTypes.map(type => <option key={type}>{type}</option>)}</select></label>
          <fieldset><legend className="mb-2 text-sm font-semibold">Access</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{accessOptions.map(option => <HiveChip key={option} active={access === option} onClick={() => setAccess(option)}>{option}</HiveChip>)}</div></fieldset>
          {access === 'Paid' && <HiveField label="Price (₦)" name="price" type="number" min="1" required />}
          <HiveField label="Release date" name="releaseDate" type="date" />
          <label className="flex min-h-11 items-center justify-between"><span>Allow downloads</span><Switch name="downloads" /></label>
          <HiveButton type="submit" variant="honey" className="w-full">Upload release</HiveButton>
          {status && <p role="status" className="text-sm text-muted">{status}</p>}
        </form>
      </HiveCard>
    </div>
  )
}
