let clearSession = false;
let data = null;

chrome.runtime.onMessage.addListener(
    function (request, sender, sendResponse) {
        if (request.message === "clicked_auto_launch") {
            clearSession = true;
            data = JSON.parse(atob(request.data));
            let fullUrl = data.url + getUri(request.ui);

            const protocol = "https://";
            if (!fullUrl.includes(protocol))
                fullUrl = protocol + fullUrl;

            window.open(fullUrl);

        } else if (request.message === "content_scrip_running") {
            if (clearSession) {
                clearSession = false;
                chrome.tabs.query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message":"clear_local_session"
                    };
                    chrome.tabs.sendMessage(tabs[0].id, request);
                });
            }
        } else if (request.message === "page_ready_for_login") {
            if (data) {
                chrome.tabs.query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message":"do_login",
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

function getUri(ui) {
    let classicUriValue = "/classic/priceFxWeb.html";
    let unityUriValue = "/app/#/login";

    chrome.storage.local.get('autoLaunchUris', items => {
        if (items.autoLaunchUris) {
            classicUriValue = items.autoLaunchUris.classic ? items.autoLaunchUris.classic : classicUriValue;
            unityUriValue = items.autoLaunchUris.unity ? items.autoLaunchUris.unity : unityUriValue;
        }
    });

    return ui === "classic" ? classicUriValue : unityUriValue;
}

