import { Storage } from "@plasmohq/storage"

import { addProtocol, generateRandomString } from "@/lib/utils"
import type { Login, LoginData } from "@/types/types"

const JWT_EXPIRY_MINUTES = 5
const DEFAULT_PASSWORD_LENGTH = 16

export interface CreateAdminResult {
    success: boolean
    message?: string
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
                .map((e) => e.errorMessage)
                .join("\n")
            throw new Error(concatErrors)
        } else if (response?.ok === false) {
            console.log("Unhandled error in response", response)
            throw new Error("Unhandled error in response, see console")
        }
        return responseJson
    }

    const authenticate = async (login: Login): Promise<ApiCredential> => {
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
        password: string = generateRandomString(DEFAULT_PASSWORD_LENGTH)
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

        const responseJson = await getValidatedResponseJson(response)
        // no return result for password change success
    }

    const assignBusinessRole = async (login: Login, auth: ApiCredential, businessRoleId: number) => {
        const endpoint = `accountmanager.changepassword/${businessRoleId}`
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

        const responseJson = await getValidatedResponseJson(response)
        // no return result for password change success
    }

    const makeAdmin = async (login: Login, auth: ApiCredential, userId: string): Promise<void> => {
        const baseUrl = getApiBaseUrl(login)

        // get business roles from partition
        const businesRoles = await fetchObjects(login, auth, "BR")

        console.log("BRs", businesRoles)

        // assign all business roles to user, assuming one of them should be "AllRoles" or similar

        // manually assign single "admin" permission just in case BR's don't cover it, the user can always update themselves
    }

    async function createAdmin(
        newUserEmail: string,
        newUserName: string,
        login: Login,
        password?: string
    ): Promise<CreateAdminResult> {
        let stage = ""
        try {
            // get jwt
            stage = "authenticating"
            const auth = await authenticate(login)

            // create user
            stage = "creating user"
            const userResult = await addUser(login, auth, newUserName, newUserEmail)
            const userId = userResult.typedId.split(".")[1]

            // set password
            stage = "setting password"
            await changePassword(login, auth, userId, password)

            // make admin
            stage = "setting permissions"
            await makeAdmin(login, auth, userResult.typedId)

            return {
                success: true
            }
        } catch (e) {
            const errorMessage = `Error creating admin while ${stage}: \r\n\r\n ${e.message}}`
            console.log(errorMessage, e)
            return {
                success: false,
                message: errorMessage
            }
        }
    }

    return { createAdmin }
}
