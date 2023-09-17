import { Storage } from "@plasmohq/storage"

import { addProtocol, generateRandomPassword } from "@/lib/utils"
import type { Login, LoginData, LoginMinimal } from "@/types/types"

const JWT_EXPIRY_MINUTES = 5

export interface UpdatePasswordResult {
    success: boolean
    message?: string
    login?: LoginMinimal
}

export interface CreateAdminResult {
    success: boolean
    message?: string
    login?: LoginMinimal
}

interface ApiCredential {
    jwt: string
    csrfToken: string
}

// should contain full user create result, just asserting the props I need linting on
interface AddUserResult {
    typedId: string
    email: string
    activated: boolean
}

export function usePricefxAutomation() {
    const getApiBaseUrl = (login: Login) => {
        return `${addProtocol(login.url)}/pricefx/${login.partition}/`
    }

    const getValidatedResponseJson = async (response: Response) => {
        const responseJson = await response.json()
        if (responseJson?.response?.errors) {
            const concatErrors = Object.values(responseJson.response.errors)
                .map((e: any) => e.errorMessage)
                .join("\n")
            throw new Error(concatErrors)
        } else if (response?.ok === false) {
            console.log("Unhandled error in response", response)
            throw new Error("Unhandled error in response, see console")
        }
        return responseJson
    }

    const authenticate = async (login: Login): Promise<ApiCredential> => {
        if (!login.username || !login?.password) throw new Error("Must have a username & password to use api")
        const endpoint = `accountmanager.getjsonwebtoken/${JWT_EXPIRY_MINUTES}`
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Basic " + btoa(`${login.partition}/${login.username}:${login.password}`)
            }
        })

        const responseJson = await getValidatedResponseJson(response)
        return {
            jwt: responseJson.response.data[0],
            csrfToken: responseJson.response.csrfToken
        }
    }

    const fetchObjects = async (
        login: Login,
        auth: ApiCredential,
        typeCode: string,
        startRow: number = 0,
        endRow: number = 200
    ) => {
        const endpoint = `fetch/${typeCode}`
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                startRow: startRow,
                endRow: endRow,
                operationType: "fetch",
                textMatchStyle: "exact"
            })
        })

        const responseJson = await getValidatedResponseJson(response)
        return responseJson.response.data
    }

    const addUser = async (login: Login, auth: ApiCredential, loginName: string, email: string) => {
        const endpoint = "add/U"
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    loginName: loginName,
                    email: email,
                    activated: true,
                    workflowEmailingActivated: true
                }
            })
        })

        const responseJson = await getValidatedResponseJson(response)
        const userResult = responseJson.response.data[0]
        return userResult as AddUserResult
    }

    const changePassword = async (
        login: Login,
        auth: ApiCredential,
        userId: string,
        password: string
    ): Promise<void> => {
        const endpoint = `accountmanager.changepassword/${userId}`
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    newPassword: password
                }
            })
        })

        await getValidatedResponseJson(response)
        // no return result to return
    }

    const changeSelfPassword = async (
        login: Login,
        auth: ApiCredential,
        oldPassword: string,
        newPassword: string
    ): Promise<void> => {
        const endpoint = `accountmanager.changepassword`
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    newPassword: newPassword,
                    oldPassword: oldPassword
                }
            })
        })

        await getValidatedResponseJson(response)
        // no return result to return
    }

    const assignRole = async (
        login: Login,
        auth: ApiCredential,
        userId: string,
        uniqueName: string,
        isBusinessRole: boolean = false
    ) => {
        const endpoint = `accountmanager.assign${isBusinessRole ? "business" : ""}role/${userId}`
        const baseUrl = getApiBaseUrl(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    assign: true,
                    uniqueName: uniqueName
                }
            })
        })

        await getValidatedResponseJson(response)
        // no return result to return
    }

    const makeAdmin = async (login: Login, auth: ApiCredential, userId: string): Promise<void> => {
        // manually assign "admin" user role just in case BR's don't cover it, the user can always elevate themselves
        await assignRole(login, auth, userId, "ADMIN")

        try {
            // get business roles from partition
            const businessRoles = await fetchObjects(login, auth, "BR")

            // assign all business roles to user, assuming one of them should be "AllRoles" or similar
            for (const businessRole of businessRoles) {
                await assignRole(login, auth, userId, businessRole.uniqueName, true)
            }
        } catch (e) {
            console.log("Error assigning business roles", e)
            // don't need to throw error on failed business role, as long as user-admin single perm above was ok
        }
    }

    async function updateSelfPassword(login: Login, newPassword: string): Promise<UpdatePasswordResult> {
        let stage = "starting"
        try {
            stage = "authenticating"
            const auth = await authenticate(login)

            stage = "updating password"
            await changeSelfPassword(login, auth, login.password, newPassword)

            stage = "returning"
            return {
                success: true,
                login: {
                    url: login.url,
                    partition: login.partition,
                    username: login.username,
                    password: newPassword
                }
            }
        } catch (e) {
            const errorMessage = `Error updating password while ${stage}: \r\n\r\n ${e.message}`
            console.log(errorMessage, e)
            return {
                success: false,
                message: errorMessage
            }
        }
    }

    async function createAdmin(
        newUserEmail: string,
        newUserName: string,
        login: Login,
        password?: string
    ): Promise<CreateAdminResult> {
        let stage = "starting"
        try {
            // get jwt
            stage = "authenticating"
            const auth = await authenticate(login)

            // create user
            stage = "adding user"
            const userResult = await addUser(login, auth, newUserName, newUserEmail)
            const userId = userResult.typedId.split(".")[0]

            // set password
            stage = "setting password"
            await changePassword(login, auth, userId, password)

            // make admin
            stage = "setting permissions"
            await makeAdmin(login, auth, userId)

            const newLogin: LoginMinimal = {
                url: login.url,
                partition: login.partition,
                username: newUserName,
                password: password
            }
            console.log("New User Created: ", newLogin)
            return {
                success: true,
                login: newLogin
            }
        } catch (e) {
            const errorMessage = `Error creating admin while ${stage}: \r\n\r\n ${e.message}`
            console.log(errorMessage, e)
            return {
                success: false,
                message: errorMessage
            }
        }
    }

    return { updateSelfPassword, createAdmin }
}
