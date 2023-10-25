import {MozillaAddonsAPI} from "@plasmohq/mozilla-addons-api"
import package_json from './package.json' assert {type: 'json'};

console.log("Preparing firefox...", Date.now())

const client = new MozillaAddonsAPI({
    extId: package_json.manifest.browser_specific_settings.gecko.id,
    apiKey: process.env.API_KEY,
    apiSecret: process.env.API_SECRET,
    channel: "listed"
})

console.log("Submitting firefox...", Date.now())

client.submit({
    filePath: "build/firefox-mv3-prod.zip",
    version: package_json.version,
    retry: {retries: 10, delay: 6000}
})
    .then(res => console.log("Submit response:", res, Date.now()))
    .catch(err => {
        console.error("Submit error:", err, Date.now())
        throw err
    })
