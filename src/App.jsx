import { useRef, useState } from 'react';
import { DndContext, PointerSensor, useDraggable, useDroppable,
         useSensor, useSensors } from '@dnd-kit/core';
import './App.css';

const STORAGE_KEY = 'teamboard-cards';

const COLUMNS = [
  { id: 'todo', title: 'À faire', accent: 'coral' },
  { id: 'doing', title: 'En cours', accent: 'amber' },
  { id: 'done', title: 'Terminé', accent: 'green' },
];

const DEFAULT_CARDS = [
  { id: 'demo-1', title: 'Revoir les maquettes', column: 'todo', label: 'Design', due: 'Aujourd’hui', people: ['AM', 'LS'] },
  { id: 'demo-2', title: 'Préparer le plan de sprint', column: 'todo', label: 'Planning', due: 'Vendredi', people: ['YC'] },
  { id: 'demo-3', title: 'Finaliser les composants', column: 'doing', label: 'UI', due: 'Demain', people: ['NK', 'AM'] },
  { id: 'demo-4', title: 'Tests utilisateurs', column: 'doing', label: 'Recherche', due: '3 jours', people: ['LS'] },
  { id: 'demo-5', title: 'Configurer le projet', column: 'done', label: 'Setup', due: 'Terminé', people: ['YC'] },
];

function loadCards() {
  try {
    const savedCards = localStorage.getItem(STORAGE_KEY);
    if (savedCards === null) return { cards: DEFAULT_CARDS, error: '' };

    const cards = JSON.parse(savedCards);
    const validColumns = COLUMNS.map((column) => column.id);
    if (!Array.isArray(cards) || cards.some((card) =>
      !card || typeof card.id !== 'string' || typeof card.title !== 'string' ||
      !validColumns.includes(card.column)
    )) {
      throw new Error('Données de cartes invalides');
    }

    return { cards, error: '' };
  } catch (error) {
    console.error('Impossible de charger les cartes enregistrées.', error);
    return {
      cards: [],
      error: 'Les cartes enregistrées n’ont pas pu être chargées.',
    };
  }
}

function Card({ card, onDelete }) {
  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({ id: card.id });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <li ref={setNodeRef} style={style} {...attributes} {...listeners} className="task-card">
      <div className="card-top">
        {card.label && <span className={`card-label label-${card.label.toLowerCase()}`}>{card.label}</span>}
        <button className="card-menu" onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onDelete(card.id)} aria-label={`Supprimer ${card.title}`}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="4" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="10" cy="16" r="1.4"/></svg>
        </button>
      </div>
      <h3>{card.title}</h3>
      <div className="card-footer">
        <div className="avatar-stack" aria-label="Participants">
          {(card.people || ['AM']).map((person) => (
            <span key={person} className="avatar">{person}</span>
          ))}
        </div>
        {card.due && (
          <span className="due-date">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 2v3M14 2v3M3 8h14M4 4h12a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z"/></svg>
            {card.due}
          </span>
        )}
      </div>
    </li>
  );
}

function Column({ column, cards, onDelete, onAdd }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section ref={setNodeRef} className={`board-column ${isOver ? 'is-over' : ''}`}>
      <header className="column-header">
        <div className="column-title">
          <span className={`status-dot ${column.accent}`}></span>
          <h2>{column.title}</h2>
          <span className="column-count">{cards.length}</span>
        </div>
        <button className="icon-button" aria-label={`Ajouter dans ${column.title}`} onClick={() => onAdd(column.id)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>
        </button>
      </header>
      <ul className="card-list">
        {cards.map((card) => (
          <Card key={card.id} card={card} onDelete={onDelete} />
        ))}
      </ul>
      <button className="add-card-button" onClick={() => onAdd(column.id)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>
        Ajouter une tâche
      </button>
    </section>
  );
}

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="12" y="12" width="5" height="5" rx="1"/></>,
    board: <><rect x="3" y="4" width="14" height="12" rx="2"/><path d="M8 4v12M13 4v12"/></>,
    calendar: <><rect x="3" y="5" width="14" height="12" rx="2"/><path d="M3 9h14M7 3v4M13 3v4"/></>,
    team: <><circle cx="8" cy="8" r="3"/><circle cx="15" cy="9" r="2"/><path d="M3 17c.5-3 2.5-5 5-5s4.5 2 5 5M13 13c2.5 0 4 1.5 4.5 4"/></>,
    settings: <><circle cx="10" cy="10" r="3"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.3 4.3l2.1 2.1M13.6 13.6l2.1 2.1M15.7 4.3l-2.1 2.1M6.4 13.6l-2.1 2.1"/></>,
  };
  return <svg viewBox="0 0 20 20" aria-hidden="true">{paths[name]}</svg>;
}

export default function App() {
  const [initialBoard] = useState(loadCards);
  const [cards, setCards] = useState(initialBoard.cards);
  const cardsRef = useRef(initialBoard.cards);
  const [storageError, setStorageError] = useState(initialBoard.error);
  const [title, setTitle] = useState('');
  const [query, setQuery] = useState('');
  const [newCardColumn, setNewCardColumn] = useState('todo');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function updateCards(update) {
    const updatedCards = update(cardsRef.current);
    cardsRef.current = updatedCards;
    setCards(updatedCards);
    setStorageError('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCards));
    } catch (error) {
      console.error('Impossible d’enregistrer les cartes.', error);
      setStorageError('Les modifications ne peuvent pas être enregistrées.');
    }
  }

  function addCard(e) {
    e.preventDefault();
    if (!title.trim()) return;
    updateCards((currentCards) => [
      ...currentCards,
      { id: crypto.randomUUID(), title: title.trim(), column: newCardColumn, due: 'Cette semaine', people: ['AM'] },
    ]);
    setTitle('');
  }

  function openComposer(columnId) {
    setNewCardColumn(columnId);
    document.querySelector('.task-input')?.focus();
  }

  function deleteCard(id) {
    updateCards((currentCards) => currentCards.filter((card) => card.id !== id));
  }

  function handleDragEnd({ active, over }) {
    if (!over || !COLUMNS.some((column) => column.id === over.id)) return;
    updateCards((currentCards) => currentCards.map((card) =>
      card.id === active.id ? { ...card, column: over.id } : card
    ));
  }

  const filteredCards = cards.filter((card) =>
    card.title.toLowerCase().includes(query.toLowerCase().trim())
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="18" rx="2"/><rect x="14" y="3" width="7" height="11" rx="2"/></svg>
          </div>
          <span>Taskly</span>
        </div>
        <nav className="nav-list" aria-label="Navigation principale">
          <button><Icon name="grid"/><span>Vue d’ensemble</span></button>
          <button className="active"><Icon name="board"/><span>Tableau</span></button>
          <button><Icon name="calendar"/><span>Calendrier</span></button>
          <button><Icon name="team"/><span>Équipe</span></button>
        </nav>
        <div className="sidebar-bottom">
          <button><Icon name="settings"/><span>Paramètres</span></button>
          <div className="profile">
            <div className="profile-avatar">AM</div>
            <div><strong>Alex Martin</strong><span>Administrateur</span></div>
            <button aria-label="Options du profil">•••</button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-brand" aria-label="Menu"><Icon name="grid"/></button>
          <div className={`search-box ${isSearchOpen ? 'open' : ''}`}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4"/></svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)}
                   onFocus={() => setIsSearchOpen(true)} onBlur={() => setIsSearchOpen(false)}
                   placeholder="Rechercher une tâche..." aria-label="Rechercher une tâche" />
            <kbd>⌘ K</kbd>
          </div>
          <div className="topbar-actions">
            <button className="icon-button notification" aria-label="Notifications">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8a5 5 0 0110 0v4l2 2H3l2-2V8zM8 16h4"/></svg>
              <span></span>
            </button>
            <button className="invite-button">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="7" r="3"/><path d="M3 17c.5-3 2.5-5 5-5s4.5 2 5 5M15 6v6M12 9h6"/></svg>
              Inviter
            </button>
          </div>
        </header>

        <div className="board-toolbar">
          <div>
            <p className="eyebrow">ESPACE DE TRAVAIL</p>
            <h1>Projet Web</h1>
          </div>
          <div className="toolbar-actions">
            <div className="member-stack" aria-label="Membres du projet">
              <span>AM</span><span>LS</span><span>YK</span><span className="more">+3</span>
            </div>
            <button className="filter-button">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M6 10h8M8 15h4"/></svg>
              Filtrer
            </button>
          </div>
        </div>

        {storageError && <p role="alert" className="storage-error">{storageError}</p>}

        <form onSubmit={addCard} className="composer">
          <div className="input-wrap">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>
            <input className="task-input" value={title} onChange={(e) => setTitle(e.target.value)}
                   placeholder={`Ajouter une tâche dans ${COLUMNS.find((c) => c.id === newCardColumn)?.title.toLowerCase()}...`}
                   aria-label="Titre de la nouvelle tâche" />
          </div>
          <button type="submit" disabled={!title.trim()}>Ajouter</button>
        </form>

        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="board">
            {COLUMNS.map((column) => (
              <Column key={column.id} column={column} onDelete={deleteCard} onAdd={openComposer}
                      cards={filteredCards.filter((c) => c.column === column.id)} />
            ))}
          </div>
        </DndContext>
      </main>
    </div>
  );
}