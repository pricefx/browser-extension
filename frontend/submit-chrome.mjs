import {ChromeWebstoreAPI} from "@plasmohq/chrome-webstore-api"

console.log("Preparing chrome...")

const extId = process.env.CHROME_APP_ID
const clientId = process.env.CHROME_CLIENT_ID
const clientSecret = process.env.CHROME_CLIENT_SECRET
const refreshToken = process.env.CHROME_REFRESH_TOKEN

const client = new ChromeWebstoreAPI({
    extId,
    clientId,
    clientSecret,
    refreshToken
})

console.log("Submitting chrome...")

client.submit({
    filePath: "build/chrome-mv3-prod.zip",
    target: "default"
})
    .then(res => console.log("Submit response:", res))
    .catch(err => {
        console.error("Submit error:", err)
        throw new err
    })
