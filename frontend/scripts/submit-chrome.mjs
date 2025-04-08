import { ChromeWebstoreAPI } from "@plasmohq/chrome-webstore-api"

console.log("Preparing chrome...")

const client = new ChromeWebstoreAPI({
    extId: process.env.CHROME_APP_ID,
    clientId: process.env.CHROME_CLIENT_ID,
    clientSecret: process.env.CHROME_CLIENT_SECRET,
    refreshToken: process.env.CHROME_REFRESH_TOKEN
})

console.log("Submitting chrome...")

client
    .submit({
        filePath: "build/chrome-mv3-prod.zip",
        target: "default"
    })
    .then((res) => console.log("Submit response:", res))
    .catch((err) => {
        console.error("Submit error:", err)
        throw err
    })
