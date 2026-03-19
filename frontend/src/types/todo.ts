export type Todo = {
    id: string,
    title: string,
    description: string,
    completed: boolean, 
    created_at: string,
    updated_at: string,
    pendingSync?: boolean
    localOnly?: boolean
    pendingDelete?: boolean
}

export type CreateTodoInput = {
    title: string,
    description: string,
    completed: boolean
}

export type UpdateTodoInput = Partial<CreateTodoInput>