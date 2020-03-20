const {sync} = chrome.storage;
const {sendMessage, query, create, update} = chrome.tabs;
const {setBadgeText, setBadgeBackgroundColor, setIcon, setTitle, getTitle} = chrome.browserAction;

let clearSession = false;
let data = null;
let _decryptedSessions = null;
let _encryptedSessions = null;
setBadgeBackgroundColor({color: "#dc50a9"});
let environment;
let tabArray = [];

sync.get('encryptedSessions', ({encryptedSessions}) => {
    if (encryptedSessions) {
        _encryptedSessions = encryptedSessions;
        chrome.management.getSelf(({installType}) => {
            environment = installType;
            setLockedIcon(true);
            if (isDev(environment))
                getTitle({}, title => {
                    setTitle({title: `[DEV] ${title}`})
                })
        })
    }
});

chrome.runtime.onInstalled.addListener(() => {
    sync.get('encryptedSessions', ({encryptedSessions}) => {
        if (!encryptedSessions) {
            create({url: "/html/options.html"}, tab => {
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
                create({url: data.url});
            } else {
                let fullUrl = formatURL(data.url)
                getUri(request.ui).then(res => create({url: fullUrl + res}))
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
                const request = {
                    "message": "DO_LOGIN",
                    ...data
                };
                sendMessage(sender.tab.id, request, response => {
                    if (response.done)
                        data = null;
                });
            }
        } else if (request.message === "GET_SESSIONS") {
            if (request.password && _encryptedSessions) {
                decrypt(_encryptedSessions, request.password).then(res => {
                    if (res) {
                        _decryptedSessions = res;
                        setLockedIcon(false);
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
            setLockedIcon(true);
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
            sync.set({encryptedSessions: null});
            _encryptedSessions = null;
            _decryptedSessions = null;
            setLockedIcon(false);
            success = true

        } else if (request.message === "UPDATE_BADGE") {
            if (sender && sender.tab && sender.tab.id && tabArray.indexOf(sender.tab.id) === -1)
                tabArray.push(sender.tab.id)
            setBadgeText({"text": request.number.toString(), "tabId": sender.tab.id});

        } else if (request.message === "RELOAD_TAB") {
            if (sender.tab.id) {
                update(sender.tab.id, {url: request.url})
                success = true
            }
        }

        sendResponse({success})
    }
);

async function getUri(ui) {
    let classicUriValue = "/classic/priceFxWeb.html";
    let unityUriValue = "/app/#/login";

    return new Promise(resolve => {
        sync.get('autoLaunchUris', items => {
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
        sync.set({encryptedSessions: _encryptedSessions});
        success = true;
    }
    return success
}

function setLockedIcon(locked) {
    const dev = isDev(environment)
    let iconPath
    if (locked) {
        for (let id of tabArray)  // clear all tab badges
            setBadgeText({text: "", tabId: id})

        iconPath = dev ? "images/pricefx_16_dev_locked.png" : "images/pricefx_16_locked.png"
    } else {
        iconPath = dev ? "images/pricefx_16_dev.png" : "images/pricefx_16.png"
    }
    setIcon({
        path: {
            "16": iconPath,
        }
    });
}

function isDev(env) {
    return env === "development"
}