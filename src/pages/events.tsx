import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Participant {
  userId: string;
}

interface EventItem {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  deadline: string;
  participants: Participant[];
}

export default function EventsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; username: string } | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  
  // États pour le formulaire de création
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    const loggedUser = localStorage.getItem('user');
    if (!loggedUser) {
      router.push('/');
    } else {
      setUser(JSON.parse(loggedUser));
    }
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Erreur de chargement des événements", error);
    }
  };

  useEffect(() => {
    if (user) fetchEvents();
  }, [user]);

  // Fonction pour créer l'événement en BDD
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createEvent',
          title,
          description,
          eventDate,
          deadline,
        }),
      });

      if (res.ok) {
        alert('Événement créé avec succès !');
        setTitle('');
        setDescription('');
        setEventDate('');
        setDeadline('');
        setShowForm(false);
        fetchEvents();
      } else {
        const data = await res.json();
        alert(data.message);
      }
    } catch (error) {
      alert("Erreur lors de la création de l'événement");
    }
  };

  const handleRegisterEvent = async (eventId: string) => {
    if (!user) return;
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, userId: user.id }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Inscription réussie !');
        fetchEvents();
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Erreur lors de l'inscription");
    }
  };

  if (!user) return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Chargement...</div>;

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const pastEvents = events.filter(e => new Date(e.eventDate).toISOString().split('T')[0] < todayStr);
  const currentEvents = events.filter(e => new Date(e.eventDate).toISOString().split('T')[0] === todayStr);
  const futureEvents = events.filter(e => new Date(e.eventDate).toISOString().split('T')[0] > todayStr);

  const renderEventCard = (event: EventItem, isPast: boolean) => {
    const hasJoined = event.participants.some(p => p.userId === user.id);
    const isDeadlinePassed = new Date() > new Date(event.deadline);

    return (
      <div key={event.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-indigo-300">{event.title}</h3>
          <p className="text-slate-300 text-sm mt-1 mb-4">{event.description}</p>
          <div className="text-xs text-slate-400 space-y-1 bg-slate-900/50 p-2 rounded">
            <div>📅 **Date :** {new Date(event.eventDate).toLocaleDateString()}</div>
            <div>⏳ **Date Limite :** {new Date(event.deadline).toLocaleDateString()}</div>
            <div>👥 **Participants :** {event.participants.length} inscrit(s)</div>
          </div>
        </div>
        
        {!isPast && (
          <button
            onClick={() => handleRegisterEvent(event.id)}
            disabled={hasJoined || isDeadlinePassed}
            className={`mt-4 w-full py-2 rounded-lg font-semibold text-xs transition ${
              hasJoined 
                ? 'bg-green-600/20 text-green-400 border border-green-500/30 cursor-default' 
                : isDeadlinePassed 
                  ? 'bg-red-600/20 text-red-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {hasJoined ? '✓ Inscrit' : isDeadlinePassed ? 'Date limite dépassée' : "S'inscrire à l'événement"}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <nav className="bg-slate-800 border-b border-slate-700 p-4 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Link href="/feed" className="text-sm font-semibold text-slate-400 hover:text-indigo-400 transition flex items-center gap-1">
              🏠 Fil d'actualité
            </Link>
            <h1 className="text-xl font-bold text-indigo-400">📅 Événements</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* ➕ Bouton Ajouter un événement */}
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1"
            >
              {showForm ? '✖ Fermer' : '➕ Créer un événement'}
            </button>
            <span className="text-sm bg-slate-700 px-3 py-1 rounded-full">👤 {user.username}</span>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-4 mt-6 space-y-10">
        
        {/* FORMULAIRE DE CRÉATION D'ÉVÉNEMENT (S'AFFICHE SI SHOWFORM EST TRUE) */}
        {showForm && (
          <form onSubmit={handleCreateEvent} className="bg-slate-800 p-5 rounded-xl border border-indigo-500/40 shadow-lg space-y-4 max-w-xl mx-auto animate-fadeIn">
            <h2 className="text-md font-bold text-indigo-400">📝 Ajouter un nouvel événement</h2>
            
            <div>
              <label className="block text-xs text-slate-400 mb-1">Sujet / Titre de l'événement</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Soirée Intégration Pilsen"
                className="w-full p-2 bg-slate-700 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Détails de l'événement, lieu, rendez-vous..."
                className="w-full p-2 bg-slate-700 rounded text-sm text-white h-20 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Date de l'événement</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full p-2 bg-slate-700 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Date limite d'inscription</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2 bg-slate-700 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg text-xs transition">
              Enregistrer l'événement
            </button>
          </form>
        )}

        {/* 1. ÉVÉNEMENTS EN COURS */}
        <section>
          <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">🔥 Événements en cours (Aujourd'hui)</h2>
          {currentEvents.length === 0 ? (
            <p className="text-slate-500 text-sm italic">Aucun événement de prévu aujourd'hui.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{currentEvents.map(e => renderEventCard(e, false))}</div>
          )}
        </section>

        {/* 2. ÉVÉNEMENTS FUTURS */}
        <section>
          <h2 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">🚀 Événements futurs</h2>
          {futureEvents.length === 0 ? (
            <p className="text-slate-500 text-sm italic">Aucun événement futur programmé pour le moment.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{futureEvents.map(e => renderEventCard(e, false))}</div>
          )}
        </section>

        {/* 3. ÉVÉNEMENTS PASSÉS */}
        <section>
          <h2 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">🎬 Événements passés</h2>
          {pastEvents.length === 0 ? (
            <p className="text-slate-500 text-sm italic">Aucun historique d'événement.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-60">{pastEvents.map(e => renderEventCard(e, true))}</div>
          )}
        </section>
      </main>
    </div>
  );
} 
