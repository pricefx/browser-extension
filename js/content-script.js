const {sync} = chrome.storage;
const {sendMessage, onMessage} = chrome.runtime;
const envLoopCount = 10
const envLoopWait = 3000
let readyFlag = false;
let isLoginPage = false;
let _decryptedSessions = null;
let loaderTimeout = null;

sync.get('adblock', ({adblock}) => {
    if (adblock) {
        const removeElementById = id => {
            const element = document.getElementById(id);
            if (element) {
                element.parentNode.removeChild(element);
            }
        };

        removeElementById("pfx-showcase-section");
        removeElementById("loading");

        const head = document.head || document.getElementsByTagName("head")[0];
        const style = document.createElement("style");
        style.type = "text/css";
        style.appendChild(
            document.createTextNode(".pfx-login-window {left: 50% !important;}")
        );
        head.appendChild(style);
    }
});

async function doLogin(username, partition, password, colour) {
    let classic = isClassicUI();
    if (partition === "*") {
        partition = prompt("Please enter partition name", "");
    }
    let authData = btoa(partition + "/" + username + ":" + password)

    let usernameElement = document.getElementsByName("username")[0]
    let partitionElement = document.getElementsByName("partition")[0]
    let passwordElement = document.getElementsByName("password")[0]

    try {
        usernameElement.value = username;
        partitionElement.value = partition;
        passwordElement.value = password;

        if (!classic) {
            const elements = [usernameElement, partitionElement, passwordElement];
            // Must interact with form fields otherwise form is submitted empty
            // This was necessary previously, but with new login method, if login fails user can retry manually
            for (let el of elements) {
                const event = document.createEvent('HTMLEvents');
                event.initEvent('input', true, true);
                el.dispatchEvent(event);
            }
        }

    } catch (err) {
    }

    toggleLoader(true, classic)

    let url = window.location.origin + "/pricefx/" + partition + "/login/extended"
    const response = await fetch(url, {
        method: 'POST',
        mode: 'cors',
        cache: 'no-cache',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'authorization': `Basic ${authData}`,
            "accept": "*/*",
            "accept-language": "en-US,en;q=0.9",
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin"
        }
    });
    let json = await response.json();

    if (json && json.response && !json.response.errors) {
        let csrfToken = json.response.csrfToken
            ? json.response.csrfToken.split("").reverse().join("") + "a"
            : null
        let auth = {
            authenticated: {
                authenticator: "authenticator:pricefx",
                csrfToken,
                partition
            }
        }
        let prevSession = localStorage.getItem("pfx_auth_session");
        if (prevSession) {
            let prevSessionObj = JSON.parse(prevSession)
            if (prevSessionObj.authenticated && prevSessionObj.authenticated.csrfToken) {
                const {partition} = prevSessionObj.authenticated
                localStorage.setItem("pfx_auth_session_" + partition, prevSession);
            }
        }
        let authString = JSON.stringify(auth);
        localStorage.setItem("pfx_auth_session", authString);
        localStorage.setItem("pfx_auth_session_" + partition, authString);

        sessionStorage.setItem("pfx_partition", partition);

        let urlWithoutHash = location.protocol + '//' + location.host + location.pathname + location.search
        sendMessage({message: "RELOAD_TAB", url: urlWithoutHash}, () => {
            if (colour) {
                sessionStorage.setItem("environmentColour", colour);
                applyEnvironmentColour();
            }
        })

    } else {
        toggleLoader(false, classic)
    }
}

function checkLoginPage() {
    setInterval(() => {
        const isLoginUrl = window.location.hash.includes("login");
        const isClassicLogin = document.getElementById("pfx-login-section");
        const isUnityLogin = document.getElementsByClassName("pfxui-login").length > 0;
        isLoginPage = isLoginUrl && (isClassicLogin || isUnityLogin);

        if (isLoginPage && !readyFlag) {
            readyFlag = true;
            sendMessage({"message": "PAGE_READY_FOR_LOGIN"})

        } else if (isLoginPage && !_decryptedSessions) {
            sendMessage({"message": "GET_SESSIONS"}, (res) => {
                if (res && res._decryptedSessions) {
                    _decryptedSessions = res._decryptedSessions;
                    let contextSessions = filterByDomain(window.location.hostname, JSON.parse(_decryptedSessions));
                    if (contextSessions && contextSessions.length) {
                        sendMessage({message: "UPDATE_BADGE", number: contextSessions.length})
                    }
                }
            });

        } else if (!isLoginPage) {
            sendMessage({message: "UPDATE_BADGE", number: ""})

        }

    }, 1000);
}

function isClassicUI() {
    return ['/classic/', 'priceFxWeb.html'].some(pathSubstring => window.location.pathname.includes(pathSubstring));
}

function applyEnvironmentColour(count = 0) {
    const colour = sessionStorage.getItem("environmentColour");
    if (colour && ['#fff', '#ffffff', 'white', 'White'].indexOf(colour) < 0) {
        if (isClassicUI()) {
            setTimeout(() => {
                const elements = document.getElementsByClassName("pfx-mainNav");
                if (elements.length > 0) {
                    const elementsArray = Array.from(elements);
                    elementsArray.push(document.querySelector("[eventproxy=isc_StatusBar_0]"));
                    elementsArray.forEach(
                        element => (element.style.backgroundColor = colour)
                    );

                } else if (count < envLoopCount) {
                    applyEnvironmentColour(count + 1);
                }
            }, envLoopWait)

        } else {
            setTimeout(() => {
                const unityHeader = document.getElementById("pfx-page-header");
                const unityAppHeader = document.getElementsByClassName("sharedAppHeader")[0];

                if (unityHeader) {
                    for (let el of unityHeader.childNodes) {
                        if (el.nodeName === "DIV") {
                            el.style.borderBottom = `${colour} solid 4px`;
                            break;
                        }
                    }
                    document.querySelector("body").style.borderBottom = `${colour} solid 8px`;
                } else if (unityAppHeader) {
                    unityAppHeader.style.borderBottom = `${colour} solid 4px`;
                    document.getElementById("root").style.borderBottom = `${colour} solid 8px`;

                } else if (count < envLoopCount) {
                    applyEnvironmentColour(count + 1);
                }

            }, envLoopWait)
        }
    }
}

function addListener() {
    onMessage.addListener(
        function (request, sender, sendResponse) {
            if (request.message === "DO_LOGIN") {
                const {partition, username, password, colour} = request;
                doLogin(username, partition, password, colour);
                sendResponse({done: true})

            } else if (request.message === "CLEAR_PFX_SESSION") {
                localStorage.setItem("pfx_auth_session", "");

            } else if (request.message === "ECHO") {
                sendResponse({echo: isLoginPage, domain: window.location.hostname})
            }
        }
    );

    // notify background.js that content-script running
    sendMessage({"message": "CONTENT_SCRIPT_RUNNING"})
}

function toggleLoader(show, isClassic) {
    if (loaderTimeout) clearTimeout(loaderTimeout)
    let loader = document.getElementById("loader")
    let unitySubmitButton = document.getElementById("pfxui-login__submit-button")

    if (isClassic) { // Classic
        if (!loader) {
            loader = document.createElement("div")
            loader.id = "loader"
            loader.style = "display: block; position: absolute; height: 58%; width: 100%; background-color: white; z-index: 999999; cursor: default;"
            loader.innerHTML = '<div class="loader">Loading...</div>'
            let classicLoginBox = document.getElementsByClassName("windowBody")[0]
            if (classicLoginBox && classicLoginBox.childNodes.length > 1) {
                classicLoginBox.childNodes[1].insertBefore(loader, classicLoginBox.childNodes[1].childNodes[0])
            }
        }
    } else { // Unity
        if (!loader) {
            if (unitySubmitButton) {
                let loader = document.createElement("div");
                loader.style.height = "3rem"
                loader.id = "loader"
                loader.innerHTML = `
                    <div role="status" class="slds-spinner slds-spinner_medium slds-spinner_brand" style="display: inherit">
                        <div class="slds-spinner__dot-a" style="display: inherit"></div>
                        <div class="slds-spinner__dot-b" style="display: inherit"></div>
                    </div>
                `
                unitySubmitButton.parentElement.insertBefore(loader, unitySubmitButton)
            }
        }
    }
    if (loader)
        loader.style.display = show ? "block" : "none"
    if (unitySubmitButton)
        unitySubmitButton.style.display = show ? "none" : "block"

    if (show) {
        loaderTimeout = setTimeout(() => {
            toggleLoader(false, isClassic)
        }, 10000)
    }
}

(() => {
    setTimeout(() => {
        checkLoginPage();
        applyEnvironmentColour();
        addListener();
    }, 100)
})();
