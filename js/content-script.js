const {local} = chrome.storage;
const {sendMessage, onMessage} = chrome.runtime;
let readyFlag = false;
let isLoginPage = false;
let _decryptedSessions = null;

//adblock
local.get("adblock", items => {
    if (items.adblock) {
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

function doLogin(username, partition, password, colour) {

    if (partition == "*") {
        partition = prompt("Please enter partition name", "");
    }

    document.getElementsByName("username")[0].value = username;
    document.getElementsByName("partition")[0].value = partition;
    try {
        document.getElementsByName("password")[0].value = password;
    } catch (err) {
    }

    if (isClassicUI()) {
        // Auto-Login
        const enterKeyPress = new KeyboardEvent("keypress", {bubbles: true, cancelable: true, keyCode: 13});
        const loginButton = document.querySelector('input[name="password"]');
        let res = loginButton.dispatchEvent(enterKeyPress);
        document.getElementsByClassName("buttonRounded")[0].textContent = "⏳";

    } else {
        const elements = [
            ...document.getElementsByName("username"),
            ...document.getElementsByName("partition"),
            ...document.getElementsByName("password")
        ];
        // Must interact with form fields otherwise form is submitted empty
        for (let el of elements) {
            const event = document.createEvent('HTMLEvents');
            event.initEvent('input', true, true);
            el.dispatchEvent(event);
        }
        const loginButton = document.getElementById("pfxui-login__submit-button");
        loginButton.click();
        loginButton.textContent = " ‎ ‎ ⏳ ‎ ‎ ";
    }

    if (colour) {
        sessionStorage.setItem("environmentColour", colour);
        applyEnvironmentColour();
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
                    let sessions = groupByUrl(JSON.parse(_decryptedSessions));
                    let contextSessions = sessions[window.location.hostname] || [];

                    if (sessions["*"]) {
                        for (let session of sessions["*"])
                            contextSessions.unshift(session);
                    }

                    if (sessions["*"]) {
                        for (let session of sessions["*"])
                            contextSessions.unshift(session);
                    }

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

                } else if (count < 5) {
                    applyEnvironmentColour(count + 1);
                }
            }, 3000)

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

                } else if (count < 5) {
                    applyEnvironmentColour(count + 1);
                }

            }, 3000)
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
                localStorage.clear();

            } else if (request.message === "ECHO") {
                sendResponse({echo: isLoginPage, domain: window.location.hostname})
            }
        }
    );

    // notify background.js that content-script running
    sendMessage({"message": "CONTENT_SCRIPT_RUNNING"})

}

(() => {
    setTimeout(() => {
        checkLoginPage();
        applyEnvironmentColour();
        addListener();
    }, 100)

})();
