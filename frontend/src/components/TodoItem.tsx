import type { Todo } from '../types/todo'

// define los datos que espera el componente
type TodoItemProps = {
    // el dato prop tarea debe tener forma de Todo
    tarea: Todo
    eliminarTarea: (id: string) => Promise<void>
    cambiarEstadoTarea: (id: string) => Promise<void>
}

// el componente recba una prop llamada tarea
function TodoItem({ tarea, eliminarTarea, cambiarEstadoTarea }: TodoItemProps) {
    return (
        <li>
            {tarea.title} - {tarea.completed ? 'Completada' : 'Pendiente'}
            {tarea.localOnly && <span> Creada offline</span>}
            {tarea.pendingSync && <span> Pendiente de sincronización</span>}

            <button onClick={() => cambiarEstadoTarea(tarea.id)}>Cambiar estado</button>
            <button onClick={() => eliminarTarea(tarea.id)}>Eliminar</button>
        </li>
    )
}

export default TodoItem