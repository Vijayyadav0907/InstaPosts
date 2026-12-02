import { useEffect, useRef, useState } from 'react'
import './App.css'

// Vite proxies this path locally; vercel.json proxies it to Render in production.
const API = '/api/v1'
async function request(path, options = {}) {
  let response
  try { response = await fetch(`${API}${path}`, options) }
  catch { throw new Error('Cannot reach the server. Please check your connection and try again.') }
  const data = await response.json().catch(() => null)
  if (!data) throw new Error(`The server returned an invalid response (${response.status}). It may be starting up. Please try again shortly.`)
  if (!response.ok || !data || data.success === false) throw new Error(data?.error || data?.message || 'The request failed. Please try again.')
  return data
}
function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    photo: <><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    edit: <><path d="m15 4 5 5M4 20l5-1L20 8a3.5 3.5 0 0 0-5-5L4 14z"/></>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
function App() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const editor = useRef(null)
  const deleteDialog = useRef(null)
  const input = useRef(null)
  const generation = useRef(0)

  async function loadPosts() {
    const current = ++generation.current
    setLoading(true); setError('')
    try { const data = await request('/get-posts'); if (current === generation.current) setPosts(data.posts || []) }
    catch (err) { if (current === generation.current) setError(err.message) }
    finally { if (current === generation.current) setLoading(false) }
  }
  useEffect(() => { loadPosts(); return () => { generation.current++ } }, [])
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file); setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 5000); return () => clearTimeout(timer) }, [notice])

  function openEditor(post = null) {
    setEditing(post); setCaption(post?.caption || ''); setFile(null); setFormError('')
    if (input.current) input.current.value = ''
    editor.current.showModal()
  }
  function selectFile(selected) {
    if (!selected) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) { setFormError('Choose a JPG, PNG, or WEBP image.'); return }
    if (selected.size > 5 * 1024 * 1024) { setFormError('Your image must be 5 MB or smaller.'); return }
    setFile(selected); setFormError('')
  }
  async function savePost(event) {
    event.preventDefault()
    if (!file || !caption.trim()) { setFormError('Choose an image and write a caption before sharing.'); return }
    setBusy(true); setFormError('')
    const body = new FormData(); body.append('image', file); body.append('caption', caption.trim())
    try {
      const data = await request(editing ? `/update-post/${editing._id}` : '/create-post', { method: editing ? 'PATCH' : 'POST', body })
      generation.current++; setLoading(false)
      setPosts(previous => editing ? previous.map(post => post._id === editing._id ? data.post : post) : [data.post, ...previous])
      editor.current.close(); setFile(null); setNotice(editing ? 'Your post has been updated.' : 'Your moment is now shared.')
    } catch (err) { setFormError(err.message) }
    finally { setBusy(false) }
  }
  async function removePost() {
    setBusy(true); setFormError('')
    try {
      await request(`/delete-post/${deleting._id}`, { method: 'DELETE' })
      generation.current++; setLoading(false)
      setPosts(previous => previous.filter(post => post._id !== deleting._id))
      deleteDialog.current.close(); setDeleting(null); setNotice('Post deleted.')
    } catch (err) { setFormError(err.message) }
    finally { setBusy(false) }
  }
  const visible = posts.filter(post => (post.caption || '').toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === 'newest' ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt))
  const date = value => value && !Number.isNaN(Date.parse(value)) ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Just shared'

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-icon"><Icon name="photo" size={25}/></span>instapost<span className="brand-dot">.</span></a>
      <div className="workspace-label">YOUR SPACE</div>
      <button className="nav-item active" onClick={() => { setQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Icon name="grid"/> My collection <span>{posts.length}</span></button>
      <button className="nav-item" onClick={() => openEditor()}><Icon name="plus"/> Create a post</button>
      <div className="sidebar-note"><span className="note-art" aria-hidden="true">&#10035;</span><h3>A little life, captured.</h3><p>The everyday. The unexpected. Make room for your favorite moments.</p></div>
      <div className="sidebar-footer"><span className="avatar">Y</span><div><strong>Your personal space</strong><small>Made for your moments</small></div></div>
    </aside>
    <main>
      <header className="topbar"><span>My collection</span><span className="topbar-note">A place for the things you see.</span><span className="avatar small">Y</span></header>
      <div className="content">
        <section className="page-heading"><div><p className="eyebrow">COLLECT. CREATE. REMEMBER.</p><h1>Your moments,<br/>all in one place<span>.</span></h1><p className="subtitle">A home for your photos and the stories behind them.</p></div><button className="primary" onClick={() => openEditor()}><Icon name="plus"/> Create post</button></section>
        <section className="welcome-banner"><div className="banner-icon"><Icon name="photo" size={32}/></div><div><h2>Life happens. Keep a little of it.</h2><p>Turn a photo into a memory worth coming back to.</p></div><span className="banner-spark" aria-hidden="true">&#10035;</span></section>
        <section aria-label="Your posts">
          <div className="collection-heading"><h2>My posts <span>{posts.length}</span></h2><button className="text-button" onClick={loadPosts} disabled={loading}><Icon name="refresh" size={16}/>{loading ? 'Loading…' : 'Refresh'}</button></div>
          <div className="toolbar"><label className="search"><Icon name="search"/><input aria-label="Search captions" placeholder="Search your moments…" value={query} onChange={event => setQuery(event.target.value)}/>{query && <button className="icon-button" aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={16}/></button>}</label><label className="sort">Sort by <select aria-label="Sort posts" value={sort} onChange={event => setSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label></div>
          {error && <div className="error-panel" role="alert"><strong>We couldn’t load your collection.</strong><p>{error}</p><button className="secondary" onClick={loadPosts}>Try again</button></div>}
          {loading ? <div className="post-grid" role="status" aria-label="Loading posts">{[1, 2, 3].map(n => <div className="skeleton" key={n}><div/><span/><span/></div>)}</div> : !error && visible.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name={query ? 'search' : 'photo'} size={38}/></span><p className="eyebrow">{query ? 'KEEP LOOKING' : 'YOUR STORY STARTS HERE'}</p><h2>{query ? 'No matching moments' : 'A blank canvas. Endless moments.'}</h2><p>{query ? 'Try a different word from your captions.' : 'Share your first photo and give it a few words to remember it by.'}</p><button className="primary" onClick={() => query ? setQuery('') : openEditor()}>{query ? 'Clear search' : 'Create your first post'}{!query && <Icon name="plus" size={18}/>}</button></div> : <div className="post-grid">{visible.map(post => <article className="post-card" key={post._id}><div className="post-image"><img src={post.image} alt={post.caption || 'Shared moment'} loading="lazy"/></div><div className="post-body"><div className="post-meta"><span className="tiny-avatar">Y</span><span>Your moment</span><time dateTime={post.createdAt}>{date(post.createdAt)}</time></div><p className="caption">{post.caption}</p><div className="post-actions"><span>In your collection</span><button className="icon-button" aria-label={`Edit post: ${post.caption}`} onClick={() => openEditor(post)}><Icon name="edit" size={18}/></button><button className="icon-button delete-button" aria-label={`Delete post: ${post.caption}`} onClick={() => { setDeleting(post); setFormError(''); deleteDialog.current.showModal() }}><Icon name="trash" size={18}/></button></div></div></article>)}</div>}
        </section>
        <footer className="page-footer"><span>Little moments. Lasting memories.</span><span>instapost © {new Date().getFullYear()}</span></footer>
      </div>
    </main>
    {notice && <div className="toast" role="status">{notice}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice('')}><Icon name="close" size={16}/></button></div>}
    <dialog ref={editor} onCancel={event => { if (busy) event.preventDefault() }} onClose={() => setFile(null)}>
      <form onSubmit={savePost}><div className="dialog-heading"><div><p className="eyebrow">MAKE A MEMORY</p><h2>{editing ? 'Edit your moment' : 'Share a new moment'}</h2></div><button type="button" className="icon-button" disabled={busy} aria-label="Close" onClick={() => editor.current.close()}><Icon name="close"/></button></div>
        <label className={`upload-zone ${preview || editing ? 'has-preview' : ''}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (!busy) selectFile(event.dataTransfer.files[0]) }}>
          {preview || editing?.image ? <img src={preview || editing.image} alt="Post preview"/> : <Icon name="photo" size={42}/>}
          <span className="upload-label"><strong>{file ? 'Choose a different photo' : editing ? 'Choose a replacement photo' : 'Choose a photo or drop it here'}</strong><small>JPG, PNG or WEBP · Up to 5 MB</small></span>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => selectFile(event.target.files[0])}/>
        </label>
        {editing && <p className="field-hint">To update this post, select a replacement image and add your caption.</p>}
        {file && <p className="file-name">{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</p>}
        <label className="caption-label" htmlFor="caption">The story behind it</label><textarea id="caption" value={caption} onChange={event => setCaption(event.target.value)} placeholder="A place, a feeling, a moment to remember…" rows={4} required disabled={busy}/>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="dialog-actions"><button type="button" className="secondary" disabled={busy} onClick={() => editor.current.close()}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving your moment…' : editing ? 'Save changes' : 'Share post'}</button></div>
      </form>
    </dialog>
    <dialog ref={deleteDialog} className="delete-dialog" onCancel={event => { if (busy) event.preventDefault() }}><span className="danger-icon"><Icon name="trash" size={28}/></span><h2>Delete this moment?</h2><p>This will remove the post and its photo from your collection. This action can’t be undone.</p>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="dialog-actions"><button className="secondary" disabled={busy} onClick={() => deleteDialog.current.close()}>Keep post</button><button className="danger" disabled={busy} onClick={removePost}>{busy ? 'Deleting…' : 'Delete post'}</button></div></dialog>
  </div>
}
export default App


