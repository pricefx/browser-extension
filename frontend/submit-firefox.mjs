import {MozillaAddonsAPI} from "@plasmohq/mozilla-addons-api"
import package_json from './package.json' assert {type: 'json'};

console.log("Preparing firefox...")

const extId = package_json.manifest.browser_specific_settings.gecko.id
const apiKey = process.env.API_KEY
const apiSecret = process.env.API_SECRET

const client = new MozillaAddonsAPI({
    extId,
    apiKey,
    apiSecret,
    channel: "listed"
})

console.log("Submitting firefox...")

client.submit({
    filePath: "build/firefox-mv3-prod.zip",
    version: package_json.version
})
    .then(res => console.log("Submit response:", res))
    .catch(err => {
        console.error("Submit error:", err)
        throw new err
    })
