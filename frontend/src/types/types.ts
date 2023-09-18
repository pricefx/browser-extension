export interface LoginData extends Login {
    isEditing?: boolean
    isSelected?: boolean
}

export type Login = {
    url: string
    partition: string
    username: string
    password: string
    colour?: string
    classicUri?: string
    unityUri?: string
    isFavourite?: boolean
    isArchived?: boolean
}

export type LoginMinimal = {
    url: string
    partition: string
    username: string
    password: string
}

export type PartialLogin = {
    url: string
    partition: string
    username: string
    colour?: string
}

export type LoginPathSettings = {
    classic: string
    unity: string
    setIndividual: boolean
}

export type SelectOption = {
    value: string
    label: string
}
