import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('');
  const [school, setSchool] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    const endpoint = isLogin ? '/api/login' : '/api/register';
    const payload = isLogin 
      ? { email, password } 
      : { email, username, password, country, school };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          localStorage.setItem('user', JSON.stringify(data.user));
          router.push('/feed');
        } else {
          setMessage('Inscription réussie ! Connectez-vous.');
          setIsLogin(true);
        }
      } else {
        setMessage(data.message || 'Une erreur est survenue.');
      }
    } catch (error) {
      setMessage('Erreur de connexion au serveur.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
      <div className="bg-slate-800 p-8 rounded-xl shadow-md border border-slate-700 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-indigo-400 mb-2">Erasmus-Students</h1>
        <p className="text-slate-400 text-center text-sm mb-6">
          {isLogin ? 'Connectez-vous à votre espace étudiant' : 'Rejoignez la communauté internationale'}
        </p>

        {message && (
          <div className={`p-3 rounded mb-4 text-sm text-center ${message.includes('réussie') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />

          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Nom d'utilisateur (Pseudo)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 bg-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Votre Pays Erasmus"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full p-3 bg-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Nom de votre école d'accueil"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full p-3 bg-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </>
          )}

          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />

          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 py-3 rounded-lg font-semibold transition">
            {isLogin ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          {isLogin ? (
            <p>Nouveau ici ? <button onClick={() => setIsLogin(false)} className="text-indigo-400 hover:underline">Créer un compte</button></p>
          ) : (
            <p>Déjà inscrit ? <button onClick={() => setIsLogin(true)} className="text-indigo-400 hover:underline">Se connecter</button></p>
          )}
        </div>
      </div>
    </div>
  );
}