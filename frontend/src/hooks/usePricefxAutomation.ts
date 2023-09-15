import { Storage } from "@plasmohq/storage"

import type { Login } from "@/types/types"

export interface CreateAdminResult {
    success: boolean
    message?: string
}

const sessionStorage = new Storage({
    area: "session"
})

export function usePricefxAutomation() {
    const logIn = async () => {
        let credential = {
            partition: FIXME,
            username: FIXME,
            password: FIXME
        }

        const endpoint = "accountmanager.getjsonwebtoken"
        const url = baseUrl + endpoint

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Basic " + btoa(`${credential.partition}/${credential.username}:${credential.password}`)
            }
        })

        let json = await response.json()
        console.log("Response", response)
        console.log("json", json)
        return json?.response
    }

    async function createAdmin(newUserEmail: string, newUserName: string, login: Login): Promise<CreateAdminResult> {
        sessionStorage
        console.log("")
        return {
            success: false
        }
    }

    return { createAdmin }
}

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
