const {local} = chrome.storage;
const {sendMessage, query} = chrome.tabs;
const {setBadgeText, setBadgeBackgroundColor} = chrome.browserAction;

let clearSession = false;
let data = null;
let _decryptedSessions = null;
let _encryptedSessions = null;
setBadgeBackgroundColor({color: "#dc50a9"});

local.get('encryptedSessions', ({encryptedSessions}) => {
    if (encryptedSessions) {
        _encryptedSessions = encryptedSessions;
        setLockBadge(true);
    }
});

chrome.runtime.onInstalled.addListener(() => {
    local.get('encryptedSessions', ({encryptedSessions}) => {
        if (!encryptedSessions) {
            chrome.tabs.create({url: "/html/options.html"}, tab => {
                console.log("Pricefx Auto-login Vault installed, opening settings...");
            });
        }
    })
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        let success = false;

        if (request.message === "LAUNCH_NEW_WINDOW") {
            clearSession = true;
            data = JSON.parse(atob(request.data));

            if (data.url === "*")
                data.url = prompt("Enter Url:");

            let isfullUrl = ["priceFxWeb", "classic", "app", "unity"].some(string => data.url.includes(string));

            if (isfullUrl) {
                chrome.tabs.create({url: data.url});
            } else {
                let fullUrl = formatURL(data.url)
                getUri(request.ui).then(res => chrome.tabs.create({url: fullUrl + res}))
            }

        } else if (request.message === "CONTENT_SCRIPT_RUNNING") {
            if (clearSession) {
                clearSession = false;
                query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message": "CLEAR_PFX_SESSION"
                    };
                    sendMessage(tabs[0].id, request);
                });
            }
        } else if (request.message === "PAGE_READY_FOR_LOGIN") {
            if (data) {
                query({active: true, currentWindow: true}, tabs => {
                    const request = {
                        "message": "DO_LOGIN",
                        ...data
                    };
                    sendMessage(tabs[0].id, request, response => {
                        if (response.done)
                            data = null;
                    });
                });
            }
        } else if (request.message === "GET_SESSIONS") {
            if (request.password && _encryptedSessions) {
                decrypt(_encryptedSessions, request.password).then(res => {
                    if (res) {
                        _decryptedSessions = res;
                        setLockBadge(false);
                        sendResponse({
                            _encryptedSessions,
                            _decryptedSessions
                        })
                    } else {
                        sendResponse({success: false})
                    }
                });
                return true;

            } else {
                sendResponse({
                    _encryptedSessions,
                    _decryptedSessions
                })
            }

        } else if (request.message === "DEAUTH") {
            _decryptedSessions = null;
            setLockBadge(true);
            success = true;

        } else if (request.message === "ENCRYPT") {
            if (!_encryptedSessions || request.overwrite) {
                encryptAndSave(request.sessions, request.password).then(success => {
                    if (success) {
                        _decryptedSessions = request.sessions;
                        sendResponse({success})
                    }
                });

            } else {
                decrypt(_encryptedSessions, request.password).then(res => {
                    if (res) {
                        encryptAndSave(request.sessions, request.password).then(success => {
                            if (success) {
                                _decryptedSessions = request.sessions;
                                sendResponse({success})
                            }
                        });
                    } else {
                        sendResponse({success: false})
                    }
                });
            }
            return true;

        } else if (request.message === "RESET") {
            local.set({encryptedSessions: null});
            _encryptedSessions = null;
            _decryptedSessions = null;
            setLockBadge(false);
            success = true

        } else if (request.message === "UPDATE_BADGE") {
            setBadgeText({"text": request.number.toString(), "tabId": sender.tab.id});
        }

        sendResponse({success})
    }
);

async function getUri(ui) {
    let classicUriValue = "/classic/priceFxWeb.html";
    let unityUriValue = "/app/#/login";

    return new Promise(resolve => {
        local.get('autoLaunchUris', items => {
            if (items.autoLaunchUris) {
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

async function encryptAndSave(string, secret) {
    let success = false;
    _encryptedSessions = await encrypt(string, secret);

    if (_encryptedSessions) {
        local.set({encryptedSessions: _encryptedSessions});
        success = true;
    }

    return success
}

function setLockBadge(set) {
    if (set) {
        setBadgeBackgroundColor({color: "#e65958"});
        setBadgeText({"text": "Lock"})

    } else {
        setBadgeBackgroundColor({color: "#dc50a9"});
        setBadgeText({"text": ""})
    }
}

chrome.management.getSelf(res => {
    if (res.installType === "development")
        chrome.browserAction.setIcon({
            path : {
                "16": "images/pricefx_16_dev.png",
            }
        });
});
