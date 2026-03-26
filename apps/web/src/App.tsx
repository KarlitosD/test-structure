import type { ChangeEvent } from 'react';
import { useMemo, useState } from 'react';
import { getUsers, postUsers } from '@monorepo/sdk';

type UserRow = {
  id: string;
  email: string;
  name: string;
};

export default function App () {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('demo@monorepo.dev');
  const [name, setName] = useState('Demo User');

  const apiBaseUrl = useMemo(() => {
    const value = import.meta.env.VITE_API_BASE_URL;
    return typeof value === 'string' && value.length > 0 ? value : 'http://localhost:3000';
  }, []);

  function onNameChange (event: ChangeEvent<HTMLInputElement>) {
    setName(event.currentTarget.value);
  }

  function onEmailChange (event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.currentTarget.value);
  }

  async function loadUsers () {
    setLoading(true);
    setError('');
    try {
      const response = await getUsers({
        headers: { Accept: 'application/json' },
      });
      setUsers(response.data as UserRow[]);
    } catch {
      setError('No se pudo obtener usuarios. Verifica que la API este levantada.');
    } finally {
      setLoading(false);
    }
  }

  async function createUser () {
    setError('');
    try {
      await postUsers({ email, name }, {
        headers: { Accept: 'application/json' },
      });
      await loadUsers();
    } catch {
      setError('No se pudo crear el usuario. Revisa los datos e intenta de nuevo.');
    }
  }

  function handleLoadUsersClick () {
    loadUsers().catch(() => undefined);
  }

  function handleCreateUserClick () {
    createUser().catch(() => undefined);
  }

  return (
    <main className='page'>
      <section className='card'>
        <h1>Frontend React + Vite</h1>
        <p>Este frontend usa el SDK generado por OpenAPI.</p>
        <p className='hint'>API base: {apiBaseUrl}</p>

        <div className='controls'>
          <button onClick={handleLoadUsersClick} disabled={loading} type='button'>
            {loading ? 'Cargando...' : 'Cargar usuarios'}
          </button>
        </div>

        <div className='form-grid'>
          <input value={name} onChange={onNameChange} placeholder='Nombre' />
          <input value={email} onChange={onEmailChange} placeholder='Email' type='email' />
          <button onClick={handleCreateUserClick} type='button'>Crear usuario</button>
        </div>

        {error ? <p className='error'>{error}</p> : null}

        <ul>
          {users.map((user) => (
            <li key={user.id}>
              <strong>{user.name}</strong> - {user.email}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
