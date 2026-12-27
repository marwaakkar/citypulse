import { useEffect, useRef, useState } from 'react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function PhotoInput() {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const remove = () => {
    input.current.value = '';
    setFile(null);
  };

  const choose = (selected) => {
    setError('');
    if (!selected) return setFile(null);
    if (!TYPES.includes(selected.type) || selected.size > 5 * 1024 * 1024) {
      remove();
      return setError('Image JPG, PNG ou WEBP de 5 Mo maximum.');
    }
    setFile(selected);
  };

  const drop = (e) => {
    e.preventDefault();
    setDrag(false);
    if (!e.dataTransfer.files.length) return;
    input.current.files = e.dataTransfer.files;
    choose(e.dataTransfer.files[0]);
  };

  return (
    <div className="ph">
        <span className="ph-title">Photo <span className="ph-required">*</span></span>
      <input
        ref={input}
        id="photo"
        className="ph-input"
        type="file"
        name="photo"
        accept={TYPES.join(',')}
        onChange={(e) => choose(e.target.files[0])}
      />

      {preview ? (
        <div className="ph-preview">
          <img src={preview} alt="Aperçu de la photo" />
          <div>
            <span>{file.name}</span>
            <small>{(file.size / 1024 / 1024).toFixed(2)} Mo</small>
          </div>
          <label htmlFor="photo">Changer</label>
        </div>
      ) : (
        <label
          htmlFor="photo"
          className={`ph-drop ${drag ? 'drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={drop}
        >
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z" />
          </svg>
          <strong>Ajouter une photo</strong>
          <small>Glissez une image ici ou cliquez · JPG, PNG, WEBP · 5 Mo</small>
        </label>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}