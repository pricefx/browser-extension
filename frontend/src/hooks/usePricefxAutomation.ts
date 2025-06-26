import { addProtocol, generateRandomPassword } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"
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
    const getApiBaseUrlFromSession = () => {
        const partition = sessionStorage.getItem(StorageKey.SystemPartition)
        const url = window.location.host
        return buildApiBaseUrl(partition, url)
    }

    const getApiBaseUrlFromLogin = (login: Login) => {
        return buildApiBaseUrl(login.partition, login.url)
    }

    const buildApiBaseUrl = (partition: string, url: string) => {
        return `${addProtocol(url)}/pricefx/${partition}/`
    }

    const getValidatedResponseJson = async (response: Response) => {
        const responseJson = await response.json()
        console.log("response json", responseJson)
        if (responseJson?.response?.errors) {
            const concatErrors = Object.values(responseJson.response.errors)
                .map((e: any) => e.errorMessage)
                .join("\n")
            throw new Error(concatErrors)
        } else if (response?.ok === false) {
            console.error("Unhandled error in response", response)
            throw new Error("Unhandled error in response, see console")
        }
        return responseJson
    }

    const authenticate = async (login: Login): Promise<ApiCredential> => {
        if (!login.username || !login?.password) throw new Error("Must have a username & password to use api")
        const endpoint = `accountmanager.getjsonwebtoken/${JWT_EXPIRY_MINUTES}`
        const baseUrl = getApiBaseUrlFromLogin(login)

        const credentials = `${login.partition}/${login.username}:${login.password}`
        const encoder = new TextEncoder()
        const credentialsBytes = encoder.encode(credentials)
        const encodedCredentials = btoa(String.fromCharCode(...credentialsBytes))

        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Basic " + encodedCredentials
            }
        })

        const responseJson = await getValidatedResponseJson(response)
        return {
            jwt: responseJson.response.data[0],
            csrfToken: responseJson.response.csrfToken
        }
    }

    const fetchObjects = async (
        typeCode: string,
        login: Login = undefined,
        auth: ApiCredential = undefined,
        startRow: number = 0,
        endRow: number = 200,
        filter: Object = undefined
    ) => {
        const endpoint = `fetch/${typeCode}`
        let baseUrl: string
        let headers: HeadersInit

        if (login && auth) {
            baseUrl = getApiBaseUrlFromLogin(login)
            headers = {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            }
        } else {
            baseUrl = getApiBaseUrlFromSession()
            headers = {
                accept: "*/*",
                "accept-language": "en-AU,en-US;q=0.9,en;q=0.8",
                "sec-ch-ua": '"Not.A/Brand";v="8", "Chromium";v="114", "Google Chrome";v="114"',
                "sec-ch-ua-mobile": "?0",
                "sec-ch-ua-platform": '"Windows"',
                "sec-fetch-dest": "empty",
                "sec-fetch-mode": "cors",
                "sec-fetch-site": "same-origin",
                "sec-gpc": "1"
            }
        }

        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: headers,
            body: JSON.stringify({
                startRow: startRow,
                endRow: endRow,
                operationType: "fetch",
                textMatchStyle: "exact",
                data: filter
            })
        })

        const responseJson = await getValidatedResponseJson(response)
        return responseJson.response.data
    }

    const addUser = async (login: Login, auth: ApiCredential, loginName: string, email: string) => {
        const endpoint = "add/U"
        const baseUrl = getApiBaseUrlFromLogin(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    loginName,
                    email,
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
        const baseUrl = getApiBaseUrlFromLogin(login)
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

    const changeEmail = async (
        login: Login,
        auth: ApiCredential,
        userId: string,
        email: string,
        oldValues: any
    ): Promise<void> => {
        const endpoint = `update/U`
        const baseUrl = getApiBaseUrlFromLogin(login)
        const response = await fetch(baseUrl + endpoint, {
            method: "POST",
            headers: {
                "X-PriceFx-jwt": auth.jwt,
                "X-PriceFx-Csrf-Token": auth.csrfToken
            },
            body: JSON.stringify({
                data: {
                    typedId: userId + ".U",
                    email
                },
                oldValues,
                operationType: "update",
                textMatchStyle: "exact"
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
        const baseUrl = getApiBaseUrlFromLogin(login)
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
        const baseUrl = getApiBaseUrlFromLogin(login)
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
            const businessRoles = await fetchObjects("BR", login, auth)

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
        password: string,
        forceCreateUser: boolean
    ): Promise<CreateAdminResult> {
        let stage = "starting"
        try {
            // get jwt
            stage = "authenticating"
            const auth = await authenticate(login)

            let existingUserResult = undefined
            if (forceCreateUser) {
                // check if user already exists and delete
                const filter = {
                    _constructor: "AdvancedCriteria",
                    operator: "and",
                    criteria: [
                        {
                            fieldName: "loginName",
                            operator: "equals",
                            value: newUserName
                        }
                    ]
                }
                const users = await fetchObjects("U", login, auth, 0, 1, filter)
                existingUserResult = users?.[0]
            }

            // create user
            stage = "adding user"
            const userResult = existingUserResult ?? (await addUser(login, auth, newUserName, newUserEmail))
            const userId = userResult.typedId.split(".")[0]

            if (newUserEmail !== userResult.email) {
                stage = "updating email"
                await changeEmail(login, auth, userId, newUserEmail, userResult)
            }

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

    async function fetchDemoVersion(): Promise<string> {
        return (
            await fetchObjects("AP", undefined, undefined, 0, 1, {
                _constructor: "AdvancedCriteria",
                operator: "and",
                criteria: [
                    {
                        fieldName: "uniqueName",
                        operator: "equals",
                        value: "DEMO_RELEASE"
                    }
                ]
            })
        )?.[0]?.value
    }

    return { fetchObjects, updateSelfPassword, createAdmin, fetchDemoVersion }
}
