import TodoItem from "./TodoItem"
import type { Todo } from '../types/todo'

type TodoListProps = {
    tareas: Todo[]
    eliminarTarea: (id: string) => Promise<void>
    cambiarEstadoTarea: (id: string) => Promise<void>
}

function TodoList({ tareas, eliminarTarea, cambiarEstadoTarea }: TodoListProps) {
    return (
        <ul>
            {tareas.map((tarea) => (
                <TodoItem 
                    key={tarea.id} 
                    tarea={tarea} 
                    eliminarTarea={eliminarTarea}
                    cambiarEstadoTarea={cambiarEstadoTarea}
                />
            ))}
        </ul>
    )
}

export default TodoList