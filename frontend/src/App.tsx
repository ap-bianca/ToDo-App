import { useState } from 'react'
import './App.css'
import TodoList from './components/TodoList'
import { useEffect } from 'react'
import { getTareas, crearTarea, borrarTarea, actualizarTarea } from './lib/api'
import type { Todo } from './types/todo' 
import { getTareasLocales, guardarTareasLocales, openDB, guardarTareaLocal, borrarTareaLocal } from './lib/db'

function App() {
  const [tareas, setTareas] = useState<Todo[]>([])
  const [nuevaTarea, setNuevaTarea] = useState('')
  const [descripcionTarea, setDescripcionTarea] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [fuenteDeDatos, setFuenteDeDatos] = useState<'local' | 'remote' | 'none'>('none')
  const [ultimaSync, setUltimaSync] = useState('')

  useEffect(() => {
    async function cargarTareas() {
      setCargando(true)
      setError(null)
      try {
        await openDB()
        const tareasObtenidas = await getTareasLocales()
        if (tareasObtenidas.length > 0) {
          setTareas(tareasObtenidas)
          setFuenteDeDatos('local')
        }
      } catch (error) {
        setError((error as Error).message)
      } 

      try{
        await sincronizarPendientes()
      } catch (error) {
        setError('Error sincronizando tareas pendientes')
      }
      
      try {
        const tareasObtenidas = await getTareas()
        setTareas(tareasObtenidas)
        setFuenteDeDatos('remote')
        setUltimaSync(new Date().toLocaleTimeString())
        await guardarTareasLocales(tareasObtenidas)
      } catch (error) {
        setError((error as Error).message)
      } finally {
        setCargando(false)
      }
    }
    cargarTareas()
  }, [])

  async function agregarTarea() {
    if (!nuevaTarea.trim()) {
      setError('El título de la tarea no puede estar vacío')
      return
    }

    try {
      const nuevaTareaCreada = await crearTarea({
        title: nuevaTarea,
        description: descripcionTarea,
        completed: false
      })

      const tareaSincronizada = { ...nuevaTareaCreada, pendingSync: false, localOnly: false, pendingDelete: false }
      setTareas((prev)=> [...prev, tareaSincronizada])
      await guardarTareaLocal(tareaSincronizada)
      setNuevaTarea('')
      setDescripcionTarea('')
      setFuenteDeDatos('remote')
      setUltimaSync(new Date().toLocaleTimeString())
    } catch (error) {
      const ahora = new Date().toISOString()
      const tareaLocal = {
        id: `local-${Date.now()}`,
        title: nuevaTarea,
        description: descripcionTarea,
        completed: false,
        created_at: ahora,
        updated_at: ahora,
        pendingSync: true,
        localOnly: true
      }
      setTareas((prev)=> [...prev, tareaLocal])
      await guardarTareaLocal(tareaLocal)
      setNuevaTarea('')
      setDescripcionTarea('')
      setFuenteDeDatos('local')
      setError('Tarea guardada en IndexedDB. Pendiente de sincronización con el servidor.')
    }
  }

  async function eliminarTarea(idEliminar: string) {
    const tareaAEliminar = tareas.find((t) => t.id === idEliminar)
    if (!tareaAEliminar) {
      setError('Tarea no encontrada')
      return
    }

    try {
      await borrarTarea(idEliminar)
      setTareas((prev)=> prev.filter((tarea) => tarea.id !== idEliminar))
      await borrarTareaLocal(idEliminar)  
      setFuenteDeDatos('remote')
      setUltimaSync(new Date().toLocaleTimeString())
    } catch (error) {
      const tareaLocalEliminada = {
        ...tareaAEliminar,
        pendingDelete: true,
        pendingSync: true,
        localOnly: tareaAEliminar.localOnly ?? false,
        updated_at: new Date().toISOString(),
      }
      await guardarTareaLocal(tareaLocalEliminada)
      setTareas((prev)=> prev.filter((t) => t.id !== idEliminar))
      setFuenteDeDatos('local')
      setError('Elimiación guardada en IndexedDB. Pendiente de sincronización con el servidor.')
    }
  }

  async function cambiarEstadoTarea(idCambiar: string) {
    const tareaActual = tareas.find((t) => t.id === idCambiar)
    if (!tareaActual) {
      setError('Tarea no encontrada')
      return
    }

    const tareaLocalActualizada = { ...tareaActual, completed: !tareaActual.completed, updated_at: new Date().toISOString(), pendingSync: true, localOnly: tareaActual.localOnly || false, pendingDelete: false }

    setTareas((prev)=> prev.map((t) => t.id === idCambiar ? tareaLocalActualizada : t))
    await guardarTareaLocal(tareaLocalActualizada)

    try {
      const tareaRemotaActualizada = await actualizarTarea(idCambiar, {completed: !tareaActual.completed})
      const tareaSincronizada = { ...tareaRemotaActualizada, pendingSync: false, localOnly: false, pendingDelete: false }
      setTareas((prev)=> prev.map((t) => t.id === idCambiar ? tareaSincronizada : t))
      await guardarTareaLocal(tareaSincronizada)
      setFuenteDeDatos('remote')
      setUltimaSync(new Date().toLocaleTimeString())
    } catch (error) {
      setFuenteDeDatos('local')
      setError('Cambio guardado en IndexedDB. Pendiente de sincronización con el servidor.')
    }
  }

  async function cargarSoloDesdeIndexedDB() {
    try {
      await openDB()
      const tareasLocales = await getTareasLocales()
      setTareas(tareasLocales)
      setFuenteDeDatos('local')
    } catch (error) {
      setError((error as Error).message)
    }
  }

  async function sincronizarPendientes(){
    try {
      await openDB()
      const tareasLocales = await getTareasLocales()
      const tareasPendientesCrear = tareasLocales.filter(t => t.pendingSync && t.localOnly && !t.pendingDelete)
      const tareasPendientesBorrar = tareasLocales.filter(t => t.pendingDelete)
      const tareasPendienteActualizar = tareasLocales.filter(t => t.pendingSync && !t.pendingDelete && !t.localOnly)


      for (const tarea of tareasPendientesBorrar) {
        try {
          if (tarea.localOnly) {
            await borrarTareaLocal(tarea.id)
            setTareas((prev) => prev.filter((t) => t.id !== tarea.id))
            continue
          }
          await borrarTarea(tarea.id)
          await borrarTareaLocal(tarea.id)
          setTareas((prev) => prev.filter((t) => t.id !== tarea.id))
        } catch (error) {
          setError('No se pudo sincronizar eliminación de: ' + tarea.title)
        }
      }

      for (const tarea of tareasPendientesCrear) {
        try {
          const tareaCreadaRemota = await crearTarea({
            title: tarea.title,
            description: tarea.description,
            completed: tarea.completed,
          })

          const tareaSincronizada: Todo = {
            ...tareaCreadaRemota,
            pendingSync: false,
            localOnly: false,
            pendingDelete: false,
          }

          await borrarTareaLocal(tarea.id)
          await guardarTareaLocal(tareaSincronizada)

          setTareas((prev) => {
            const sinTemporal = prev.filter((t) => t.id !== tarea.id)
            return [...sinTemporal, tareaSincronizada]
          })
        } catch (error) {
          setError('No se pudo sincronizar la creación de: ' + tarea.title)
        }
      }


      for (const tarea of tareasPendienteActualizar) {
        try {
          const tareaActualizadaRemota = await actualizarTarea(tarea.id, {
            title: tarea.title,
            description: tarea.description,
            completed: tarea.completed
          })
          const tareaSincronizada = { ...tareaActualizadaRemota, pendingSync: false, localOnly: false, pendingDelete: false }
          await guardarTareaLocal(tareaSincronizada)
          setTareas((prev) => prev.map((t) => t.id === tarea.id ? tareaSincronizada : t))
        } catch (error) {
          setError('No se pudo sincronizar la actualización de: ' + tarea.title)
        }
      }
    }catch (error) {
      setError('No se pudieron leer tareas locales')
    }
  }

  async function sincronizarConServidor() {
    try {
      setCargando(true)
      setError(null)

      await sincronizarPendientes()
      const tareasRemotas = await getTareas()
      setTareas(tareasRemotas)
      setFuenteDeDatos('remote')
      setUltimaSync(new Date().toLocaleTimeString())

      await guardarTareasLocales(tareasRemotas)
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setCargando(false)
    }
  }

const tareasVisibles = tareas.filter((t) => !t.pendingDelete)

return (
  <main>
    <h1>Lista de tareas</h1>

    {cargando && <p>Sincronizando tareas...</p>}
    {error && <p>Error: {error}</p>}

    <p>
      Fuente de datos:{' '}
      {fuenteDeDatos === 'local'
        ? 'IndexedDB'
        : fuenteDeDatos === 'remote'
        ? 'Servidor'
        : 'Sin datos'}
    </p>

    <p>Última sincronización: {ultimaSync || 'Todavía no sincronizado'}</p>

    {fuenteDeDatos === 'local' && (
      <p>Mostrando tareas guardadas en IndexedDB mientras se sincroniza con el servidor.</p>
    )}

    {fuenteDeDatos === 'remote' && (
      <p>Datos sincronizados con el servidor.</p>
    )}

    <button onClick={cargarSoloDesdeIndexedDB}>Cargar desde IndexedDB</button>
    <button onClick={sincronizarConServidor}>Sincronizar con servidor</button>

    <input
      type="text"
      value={nuevaTarea}
      onChange={(evento) => setNuevaTarea(evento.target.value)}
      placeholder="Nueva tarea"
    />

    <button onClick={agregarTarea}>Agregar tarea</button>

    <TodoList
      tareas={tareasVisibles}
      eliminarTarea={eliminarTarea}
      cambiarEstadoTarea={cambiarEstadoTarea}
    />
  </main>
)  
 
}

export default App
