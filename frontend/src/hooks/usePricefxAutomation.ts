import type { Login } from "@/types/types"

export interface CreateAdminResult {
    success: boolean
    message?: string
}

export function usePricefxAutomation() {
    async function createAdmin(newUserEmail: string, login: Login): Promise<CreateAdminResult> {
        console.log("")
        return {
            success: false
        }
    }

    return { createAdmin }
}
