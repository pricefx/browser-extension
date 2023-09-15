import { Storage } from "@plasmohq/storage"

import { addProtocol } from "@/lib/utils"
import type { Login, LoginData } from "@/types/types"

export interface CreateAdminResult {
    success: boolean
    message?: string
}

interface ApiCredential {
    jwt: string
    csrfToken: string
}

const JWT_EXPIRY_MINUTES = 5

export function usePricefxAutomation() {
    const getApiBaseUrl = (login: Login) => {
        return `${addProtocol(login.url)}/pricefx/${login.partition}/`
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

        const responseJson = await response.json()
        if (response?.ok && responseJson?.response?.data) {
            return {
                jwt: responseJson.response.data[0],
                csrfToken: responseJson.response.csrfToken
            }
        }
        console.log("response", response)
        console.log("responseJson", responseJson)
        throw new Error("Failed to get JWT, See Console")
    }

    async function setUserPassword(auth: ApiCredential, login: Login, loginName: string, password: string) {
        console.log("")
    }

    async function createUser(login: Login, auth: ApiCredential, loginName: string, email: string) {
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

        console.log("response", response)
        let json2 = await response.json()
        console.log("json2", json2)
    }

    async function createAdmin(newUserEmail: string, newUserName: string, login: Login): Promise<CreateAdminResult> {
        try {
            // get jwt
            const auth = await authenticate(login)

            // create user
            const user = await createUser(login, auth, newUserName, newUserEmail)

            // set password TODO

            // set roles TODO

            return {
                success: true
            }
        } catch (e) {
            console.log("Error creating admin", e)
            return {
                success: false,
                message: e.message
            }
        }
    }

    return { createAdmin }
}

/*
async function testCreateuser() {
    let baseUrl = "https://training.pricefx.eu/pricefx/lms/"

    let loginRes = await login()
    let token = loginRes?.data[0]
    let csrfToken = loginRes?.csrfToken
    console.log("jwt", token)
    console.log("csrfToken", csrfToken)

    let newUser = {
        data: {
            loginName: "test_u",
            email: "email@email.com",
            activated: true,
            workflowEmailingActivated: true
        }
    }
    const endpoint = "add/U"
    const response2 = await fetch(baseUrl + endpoint, {
        body: JSON.stringify(newUser),
        method: "POST",
        headers: {
            "X-PriceFx-jwt": token,
            "X-PriceFx-Csrf-Token": csrfToken
        }
    })
    console.log("response2", response2)
    let json2 = await response2.json()
    console.log("json2", json2)
}
*/
