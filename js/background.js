const {sync} = chrome.storage;
const {sendMessage, query, create, update} = chrome.tabs;
const {setBadgeText, setBadgeBackgroundColor, setIcon, setTitle, getTitle} = chrome.browserAction;
const {sendMessage: runtimeSendMessage, lastError, onInstalled, onMessage} = chrome.runtime

// firefox does not require chunking sync data
const storageMax = sync.QUOTA_BYTES || 102400 - 2400
const chunkSize = (sync.QUOTA_BYTES_PER_ITEM || 8192) / 2
const maxChunkCount = Math.ceil(storageMax / chunkSize)

let clearSession = false;
let data = {};
let activeSessions = {};
let _decryptedSessions = null;
let _encryptedSessions = null;
let environment;
let tabArray = [];
let classicUriValue = "/classic/priceFxWeb.html";
let unityUriValue = "/app/#/login";

setBadgeBackgroundColor({color: "#dc50a9"});
setDevEnv()
init()

function init() {
    getUris()
    sync.get(["chunkKeys", "encryptedSessions"], ({chunkKeys, encryptedSessions}) => {
        if (chunkKeys && chunkKeys.length > 0 && encryptedSessions) {
            sync.get(chunkKeys, data => {
                let joinedChunks = Object.values(data).join("")
                encryptedSessions.encrypted = JSON.parse(joinedChunks)
            })
        }
        _encryptedSessions = encryptedSessions

        chrome.management.getSelf(({installType}) => {
            environment = installType;
            setLockedIcon(Boolean(_encryptedSessions));
            if (isDev(environment))
                getTitle({}, title => {
                    if (!title.includes("[DEV]"))
                        setTitle({title: `[DEV] ${title}`})
                })
        })
    });
}

onInstalled.addListener(() => {
    sync.get('encryptedSessions', ({encryptedSessions}) => {
        if (!encryptedSessions) {
            create({url: "/html/options.html"}, tab => {
                console.log("Pricefx Auto-login Vault installed, opening settings...");
            });
        }
    })
});

onMessage.addListener((request, sender, sendResponse) => {
        let success = false;
        let tabId = sender?.tab?.id
        let tempData = {}

        if (request.message === "LAUNCH_NEW_WINDOW") {
            clearSession = true;
            tempData = JSON.parse(atob(request.data));

            if (tempData.url === "*")
                tempData.url = prompt("Enter Url:");

            let fullUrl = addHTTPSIfNotDefined(tempData.url)
            let uri = request.ui === "classic"
                ? tempData.classicUri || classicUriValue
                : tempData.unityUri || unityUriValue

            if (request.event.shiftKey) {
                chrome.extension.isAllowedIncognitoAccess(isAllowed => {
                    if (isAllowed)
                        chrome.windows.create({url: fullUrl + uri, incognito: request.event.shiftKey}, win => {
                            if (win.tabs) {
                                data[win.tabs[0].id] = tempData
                            }
                        })
                    else
                        alert("Before auto-launch into incognito/private is permitted, this extension must be granted incognito permission.")
                })
            } else {
                create({url: fullUrl + uri, active: !request.event.ctrlKey && !request.event.metaKey}, tab => {
                    if (tab) {
                        data[tab.id] = tempData
                    }
                })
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
            if (data[tabId]) {
                const request = {
                    "message": "DO_LOGIN",
                    ...data[tabId]
                };
                const {url, partition, username, colour} = data[tabId]
                sendMessage(tabId, request, response => {
                    if (response.done) {
                        activeSessions[btoa(extractHostname(url) + partition + "__" + username)] = {colour}
                        delete data[tabId]
                    }
                });
            }
        } else if (request.message === "GET_SESSIONS") {
            if (request.password && _encryptedSessions) {
                decrypt(_encryptedSessions, request.password).then(res => {
                    if (res) {
                        _decryptedSessions = decompressFromArray(res)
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
            init()
            success = true;

        } else if (request.message === "ENCRYPT") {
            request.sessions = compressToArray(request.sessions)
            if (!_encryptedSessions || request.overwrite) {
                encryptAndSave(request.sessions, request.password).then(success => {
                    if (success) {
                        _decryptedSessions = decompressFromArray(request.sessions)
                        getUris()
                        sendResponse({success})
                    }
                });
                return true;

            } else {
                decrypt(_encryptedSessions, request.password).then(res => {
                    if (res) {
                        encryptAndSave(request.sessions, request.password).then(success => {
                            if (success) {
                                _decryptedSessions = decompressFromArray(request.sessions)
                                getUris()
                                sendResponse({success})
                            }
                        });
                    } else {
                        sendResponse({success: false})
                    }
                });
                return true;
            }

        } else if (request.message === "RESET") {
            clearChunkedData(["encryptedSessions", "chunkKeys"])
            _encryptedSessions = null;
            _decryptedSessions = null;
            setLockedIcon(false);
            success = true

        } else if (request.message === "UPDATE_BADGE") {
            if (tabId && tabArray.indexOf(tabId) === -1)
                tabArray.push(tabId)

            setBadgeText({"text": request.number.toString(), tabId});

        } else if (request.message === "RELOAD_TAB") {
            if (tabId) {
                update(tabId, {url: request.url})
                success = true
            }
        } else if (request.message === "INIT") {
            init()

        } else if (request.message === "VERIFY_ENVIRONMENT") {
            if (request.data) {
                const {url, partition, username} = request.data
                const data = activeSessions[btoa(url + partition + "__" + username)]
                    || JSON.parse(_decryptedSessions).find(s => s.url.includes(url) && s.partition === partition && s.username === username)

                sendResponse({
                    data
                })
            }
        }

        sendResponse({success})
    }
);

function addHTTPSIfNotDefined(url) {
    const protocols = ["https://", "http://"];

    if (!protocols.some(protocol => url.includes(protocol)))
        url = protocols[0] + url;

    // strip trailing slash
    if (url.charAt(url.length - 1) === "/")
        url = url.slice(0, url.length - 1);

    return url;
}

async function encryptAndSave(string, secret) {
    let success = false;
    _encryptedSessions = await encrypt(string, secret);

    if (_encryptedSessions) {
        let _success = false
        let byteCount = JSON.stringify(_encryptedSessions.encrypted).length

        if (_encryptedSessions.encrypted && byteCount < storageMax) {
            let chunked = chunkObject("encryptChunk", _encryptedSessions.encrypted, chunkSize)
            chunked.chunkKeys = Object.keys(chunked)
            let enc = {..._encryptedSessions}
            delete enc.encrypted
            let dataToSync = {encryptedSessions: enc, ...chunked}

            sync.set(dataToSync, () => {
                if (lastError) {
                    console.error("chrome.runtime.lastError:", lastError)
                } else {
                    _success = true
                    clearChunkedData([], chunked.chunkKeys)
                }
                runtimeSendMessage({
                    "message": "ENCRYPT_CALLBACK",
                    success: _success,
                    error: JSON.stringify(lastError)
                })
            });

        } else {
            runtimeSendMessage({
                "message": "ENCRYPT_CALLBACK",
                success: _success,
                error: JSON.stringify({message: `Encrypted sessions exceed max sync storage (max = ${storageMax / 1000} kb)`})
            })

        }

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

function setDevEnv() {
    chrome.management.getSelf(({installType}) => {
        environment = installType;
        setLockedIcon(true);
        if (isDev(environment))
            getTitle({}, title => {
                setTitle({title: `[DEV] ${title}`})
            })
    })
}

function chunkObject(keyName, objectToStore, chunkSize) {
    let jsonstr = JSON.stringify(objectToStore);
    let i = 0;
    let storageObj = {};

    // split jsonstr into chunks and store them in an object indexed by `keyName_X`
    while (jsonstr.length > 0) {
        let key = keyName + "_" + String.fromCharCode(65 + i++);
        let variableChunkSize = chunkSize

        // trim down segment as it will be passed to JSON.stringify() again at storage time by sync.set()
        let segment = jsonstr.substr(0, chunkSize);
        while (JSON.stringify(segment).length >= chunkSize)
            segment = jsonstr.substr(0, --variableChunkSize);

        storageObj[key] = segment;
        jsonstr = jsonstr.substr(variableChunkSize);
    }
    return storageObj
}

function decompressFromArray(sessions) {
    const mapping = ["url", "partition", "username", "password", "colour", "classicUri", "unityUri"]
    let returnAsString = typeof sessions === "string"
    if (returnAsString)
        sessions = JSON.parse(sessions)

    if (sessions[0] instanceof Array)
        sessions = sessions.map(session => {
            let obj = {};
            mapping.forEach((key, i) => obj[key] = session[i] || "");
            return obj
        })

    return returnAsString ? JSON.stringify(sessions) : sessions
}

function compressToArray(sessions) {
    let returnAsString = typeof sessions === "string"
    if (returnAsString)
        sessions = JSON.parse(sessions)

    if (sessions[0] instanceof Object)
        sessions = sessions.map(session => Object.values(session))

    return returnAsString ? JSON.stringify(sessions) : sessions
}

function getUris() {
    sync.get('autoLaunchUris', ({autoLaunchUris}) => {
        if (autoLaunchUris) {
            classicUriValue = autoLaunchUris.classic || classicUriValue
            unityUriValue = autoLaunchUris.unity || unityUriValue
        }
    });
}

function clearChunkedData(extraKeysArr, keysToIgnore = []) {
    sync.get(null, (data) => {
        let keysToClear = Object.keys(data).filter(x => x.includes("encryptChunk_") && !keysToIgnore.includes(x))
        sync.remove(keysToClear.concat(extraKeysArr))
    })
}