const {local} = chrome.storage;
let clearSession = false;
let data = null;

chrome.runtime.onMessage.addListener(
    async function (request, sender, sendResponse) {
        if (request.message === "LAUNCH_NEW_WINDOW") {
            clearSession = true;
            data = JSON.parse(atob(request.data));

            if (data.url === "*")
                data.url = prompt("Enter Url:");

            let isfullUrl = ["priceFxWeb", "classic", "app", "unity"].some(string => data.url.includes(string));
            let fullUrl = isfullUrl ? data.url : formatURL(data.url) + await getUri(request.ui);
            window.open(fullUrl);

        } else if (request.message === "CONTENT_SCRIPT_RUNNING") {
            if (clearSession) {
                clearSession = false;
                chrome.tabs.query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message": "CLEAR_PFX_SESSION"
                    };
                    chrome.tabs.sendMessage(tabs[0].id, request);
                });
            }
        } else if (request.message === "PAGE_READY_FOR_LOGIN") {
            if (data) {
                chrome.tabs.query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message": "do_login",
                        ...data
                    };
                    chrome.tabs.sendMessage(tabs[0].id, request, response => {
                        if (response.done)
                            data = null;
                    });
                });
            }
        }
    }
);

async function getUri(ui) {
    let classicUriValue = "/classic/priceFxWeb.html";
    let unityUriValue = "/app/#/login";

    return new Promise(resolve => {
        local.get('autoLaunchUris', items => {
            if (items.autoLaunchUris) {
                console.log("a", new Date().getTime());

                classicUriValue = items.autoLaunchUris.classic ? items.autoLaunchUris.classic : classicUriValue;
                unityUriValue = items.autoLaunchUris.unity ? items.autoLaunchUris.unity : unityUriValue;
            }
            resolve(ui === "classic" ? classicUriValue : unityUriValue);
        });
    })
}

function formatURL(url) {
    const protocol = "https://";
    let res = url;

    if (!url.includes(protocol))
        res = protocol + url;

    // strip trailing slash
    if (res.charAt(res.length - 1) === "/")
        res = res.slice(0, res.length - 1);

    return res;
}

