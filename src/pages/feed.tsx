import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { username: string };
}

interface Post {
  id: string;
  content: string;
  mediaUrl?: string | null;
  createdAt: string;
  userId: string;
  author: { username: string };
  comments: Comment[];
}

export default function Feed() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; username: string } | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  useEffect(() => {
    const loggedUser = localStorage.getItem('user');
    if (!loggedUser) {
      router.push('/');
    } else {
      setUser(JSON.parse(loggedUser));
    }
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      if (response.ok) setPosts(data);
    } catch (error) {
      console.error("Erreur de chargement des posts", error);
    }
  };

  useEffect(() => {
    if (user) fetchPosts();
  }, [user]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || !user) return;

    setUploading(true);
    let finalMediaUrl = '';

    try {
      // Si l'utilisateur a choisi un fichier de sa galerie, on l'upload d'abord
      if (selectedFile) {
        const formData = new FormData();
        formData.append('media', selectedFile);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalMediaUrl = uploadData.url; // URL locale du fichier stocké
        } else {
          alert("Échec de l'envoi du fichier média.");
          setUploading(false);
          return;
        }
      }

      // Ensuite, on crée la publication avec le lien du fichier généré
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newPostContent, userId: user.id, mediaUrl: finalMediaUrl }),
      });

      if (response.ok) {
        setNewPostContent('');
        setSelectedFile(null);
        fetchPosts();
      }
    } catch (error) {
      alert("Erreur lors de la publication");
    } finally {
      setUploading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const content = commentInputs[postId];
    if (!content?.trim() || !user) return;

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, postId, userId: user.id }),
      });

      if (response.ok) {
        setCommentInputs({ ...commentInputs, [postId]: '' });
        fetchPosts();
      }
    } catch (error) {
      alert("Erreur lors du commentaire");
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user || !confirm("Voulez-vous vraiment supprimer cette publication ?")) return;

    try {
      const response = await fetch(`/api/posts?postId=${postId}&userId=${user.id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchPosts();
    } catch (error) {
      alert("Impossible de supprimer la publication.");
    }
  };

  const isVideoUrl = (url: string) => {
    return url.match(/\.(mp4|webm|ogg)$/i);
  };

  if (!user) return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Chargement...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <nav className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            {/* 📅 Bouton d'accès aux événements inséré ici */}
            <button 
              onClick={() => router.push('/events')} 
              className="text-sm font-semibold text-slate-200 hover:text-indigo-400 bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
            >
              📅 Événements
            </button>
            <h1 className="text-xl font-bold text-indigo-400">🚀 Erasmus-Students Fil</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm bg-slate-700 px-3 py-1 rounded-full">👤 {user.username}</span>
            <button onClick={() => { localStorage.removeItem('user'); router.push('/'); }} className="text-sm bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg transition">
              Déconnexion
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto p-4 mt-6">
        {/* Formulaire de publication modifié */}
        <form onSubmit={handlePublish} className="bg-slate-800 p-4 rounded-xl border border-slate-700 mb-6 shadow-md space-y-4">
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder={`Quoi de neuf, ${user.username} ?`}
            className="w-full p-3 bg-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-20"
            required
          />
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            {/* Bouton d'importation de fichier stylisé */}
            <label className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-2 rounded-lg cursor-pointer text-xs font-medium transition">
              📁 {selectedFile ? 'Changer de média' : 'Ajouter une photo / vidéo'}
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>

            {selectedFile && (
              <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded truncate max-w-xs">
                📄 {selectedFile.name}
              </span>
            )}

            <button 
              type="submit" 
              disabled={uploading}
              className="bg-indigo-600 hover:bg-indigo-500 font-semibold px-5 py-2 rounded-lg transition text-sm disabled:opacity-50 ml-auto"
            >
              {uploading ? 'Envoi...' : 'Publier'}
            </button>
          </div>
        </form>

        {/* Liste des publications */}
        <div className="space-y-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <span className="font-semibold text-indigo-300">@{post.author.username}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {new Date(post.createdAt).toLocaleDateString()} à {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {user.id === post.userId && (
                    <button onClick={() => handleDeletePost(post.id)} className="text-slate-500 hover:text-red-400 p-1 rounded transition">🗑️</button>
                  )}
                </div>
              </div>
              <p className="text-slate-200 whitespace-pre-wrap mb-4">{post.content}</p>

              {/* Rendu dynamique des médias locaux */}
              {post.mediaUrl && (
                <div className="mb-4 rounded-lg overflow-hidden border border-slate-700 max-h-96 bg-slate-900 flex justify-center items-center">
                  {isVideoUrl(post.mediaUrl) ? (
                    <video src={post.mediaUrl} controls className="w-full h-auto max-h-96" />
                  ) : (
                    <img src={post.mediaUrl} alt="Média publication" className="w-full h-auto max-h-96 object-contain" />
                  )}
                </div>
              )}

              {/* SECTION COMMENTAIRES */}
              <div className="border-t border-slate-700 pt-3 mt-4 space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Commentaires ({post.comments.length})</h4>
                
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="bg-slate-700/50 p-2 rounded-lg text-sm">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium text-indigo-400 text-xs">@{comment.author.username}</span>
                        <span className="text-[10px] text-slate-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-300">{comment.content}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    placeholder="Écrire un commentaire..."
                    className="flex-1 p-2 bg-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded-lg text-xs font-medium transition">
                    Répondre
                  </button>
                </form>
              </div>

            </div>
          ))}
        </div>
      </main>
    </div>
  );
}