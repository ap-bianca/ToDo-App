import type { CreateTodoInput, UpdateTodoInput } from '../types/todo';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function getTareas() {
    const response = await fetch(`${API_URL}/api/todos`);
    if (!response.ok) {
        throw new Error('Error al obtener las tareas');
    }
    return response.json();
}

export async function crearTarea(tarea: CreateTodoInput) {
    const response = await fetch(`${API_URL}/api/todos`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(tarea)
    });
    if (!response.ok) {
        throw new Error('Error al crear la tarea');
    }
    return response.json();
}

export async function borrarTarea(id: string) {
    const response = await fetch(`${API_URL}/api/todos/${id}`, {
        method: 'DELETE'
    });
    if (!response.ok) {
        throw new Error('Error al eliminar la tarea');
    }
}

export async function actualizarTarea(id: string, tarea: UpdateTodoInput) {
    const response = await fetch(`${API_URL}/api/todos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(tarea)
    });
    if (!response.ok) {
        throw new Error('Error al actualizar la tarea');
    }
    return response.json();
}
