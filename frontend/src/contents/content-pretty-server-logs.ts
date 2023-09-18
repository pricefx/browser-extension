import { Storage } from "@plasmohq/storage"
import css_serverLogs from "data-text:./css-tweaks/server-logs.css"
import type { PlasmoCSConfig } from "plasmo"

import { addStyle } from "@/lib/utils"
import { StorageKey } from "@/storage/keys"





export const config: PlasmoCSConfig = {
    matches: [
        "https://*.pricefx.com/pricefx*log",
        "https://*.pricefx.eu/pricefx*log",
        "http://localhost/pricefx*log",
        "https://*.pricefx.com/pricefx*servelokilog/",
        "https://*.pricefx.eu/pricefx*servelokilog/",
        "http://localhost/pricefx*servelokilog/"
    ]
}

const storage = new Storage()
storage.get(StorageKey.PrefPrettyJsonLogsEnabled).then((prefPrettyJsonLogsEnabled) => {
    if (prefPrettyJsonLogsEnabled) {
        applyContentScript()
    }
})

function applyContentScript() {
    const jsonRegex = /((\{|\[]).*(\}|\}]))[^}]*$/
    const sandboxScriptLabel = "[SandboxAPI script]"

    addStyle(css_serverLogs, "severlogs-css")
    const isLokiLog = window.location.href.includes("servelokilog")

    setInterval(formatLogs, 1000)

    if (!isLokiLog) {
        let logs = document.getElementById("data")
        if (logs) {
            logs.style.fontSize = "small"
        }
    }
    function formatLogs() {
        // if (window.location.href.includes('servelog')) {
        let spans = isLokiLog
            ? (Array.from(document.getElementsByClassName("message")) as HTMLSpanElement[])
            : Array.from(document.querySelectorAll("span"))
        for (let s of spans) {
            if (s.innerText.includes(sandboxScriptLabel)) {
                let matched = s.innerText.match(jsonRegex)
                if (!s.getAttribute("formatter-visited") && matched) {
                    try {
                        let jsonString = matched[0].replace(" \n", "")
                        let obj = JSON.parse(jsonString)

                        // Log json object to console for easy traversal of larger objects
                        let index = s.innerText.indexOf(sandboxScriptLabel) + sandboxScriptLabel.length + 1
                        let message = s.innerText.slice(index, matched.index)
                        console.log(message, obj)

                        let formatted = JSON.stringify(obj, null, 4)
                        s.style.color = "#fff"
                        s.innerHTML = `<pre>${s.innerText.replace(jsonString, syntaxHighlight(formatted))}</pre>`
                        s.setAttribute("formatter-visited", "true")
                    } catch (e) {
                        // console.error("error formatting json")
                    }
                } else if (!s.innerText.includes("{")) {
                    s.style.backgroundColor = "#207ca0"
                    s.style.color = "#fff"
                }
            } else if (s.innerText.includes("Caught error in")) {
                s.style.backgroundColor = "#ee3131"
                s.style.color = "#fff"
            }
        }
    }
}

function syntaxHighlight(json) {
    json = json.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    return json.replace(
        /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
        function (match) {
            var cls = "number"
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    cls = "key"
                } else {
                    cls = "string"
                }
            } else if (/true|false/.test(match)) {
                cls = "boolean"
            } else if (/null/.test(match)) {
                cls = "null"
            }
            return '<span class="' + cls + '">' + match + "</span>"
        }
    )
}