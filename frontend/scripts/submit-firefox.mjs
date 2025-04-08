import {MozillaAddonsAPI} from "@plasmohq/mozilla-addons-api"
import package_json from '../package.json' assert {type: 'json'};

console.log("Preparing firefox...", Date.now())

const client = new MozillaAddonsAPI({
    extId: package_json.manifest.browser_specific_settings.gecko.id,
    apiKey: process.env.API_KEY,
    apiSecret: process.env.API_SECRET,
    channel: "listed"
})

console.log("Submitting firefox...", Date.now())

submit({
    filePath: "build/firefox-mv3-prod.zip",
    version: package_json.version,
    r: {retries: 30, delay: 6000}
})
    .then(res => console.log("Submit response:", res, Date.now()))
    .catch(err => {
        console.error("Submit error:", err, Date.now())
        throw err
    })

async function retry(
    operation,
    retries,
    delay
) {
    for (let i = 0; i < retries; i++) {
        if (await operation()) {
            return true
        }
        await new Promise((r) => setTimeout(r, delay))
    }

    return false
}

async function submit({filePath, version = "1.0.0", r = {retries: 8, delay: 2400}}) {
    console.log(r)
    const uploadResult = await client.uploadFile({
        filePath
    })

    const uploadValidated = await retry(
        async () => {
            const uploadStatus = await client.getUpload({
                uploadUuid: uploadResult.uuid
            })
            return uploadStatus.valid
        }, r.retries, r.delay
    )

    // Wait for upload to be validated
    if (!uploadValidated) {
        throw new Error("Upload has not been validated in time.")
    }

    return await client.createVersion({
        uploadUuid: uploadResult.uuid,
        version
    })
}