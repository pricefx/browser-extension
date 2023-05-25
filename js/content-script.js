const {sync} = chrome.storage;
const {sendMessage, onMessage} = chrome.runtime;

// Attempt to apply environment colouring while page loads, for upto 60s
const envLoopCount = 60
const envLoopWait = 1000

const unityPartitionLabel = "unity-partition-label"
const labelMinWidth = "80px"
const footerHeightWithLabel = "20px"
const footerHeightWithoutLabel = "8px"
let readyFlag = false;
let isLoginPage = false;
let _decryptedSessions = null;
let loaderTimeout = null;
let partitionInfo = null
let unityLabelOption = "compact"
let runOnce = false

getSessions(() => {
    //TODO remove adblock once classic is ☠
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
})

sync.get('unityLabel', ({unityLabel}) => {
    if (unityLabel) {
        unityLabelOption = unityLabel;
    }
});

async function emulateLogin(username, partition, password, colour) {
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
        isLoginPage = isloginPage()

        if (isLoginPage && !readyFlag) {
            readyFlag = true;
            sendMessage({"message": "PAGE_READY_FOR_LOGIN"})

        } else if (isLoginPage) {
            sendMessage({"message": "GET_SESSIONS"}, (res) => {
                if (res && res._decryptedSessions) {
                    _decryptedSessions = res._decryptedSessions;
                    let contextSessions = filterByDomain(window.location.host, JSON.parse(_decryptedSessions));
                    if (contextSessions && contextSessions.length) {
                        sendMessage({message: "UPDATE_BADGE", number: contextSessions.length})
                    }
                }
            });
        } else {
            sendMessage({message: "UPDATE_BADGE", number: ""})
        }

    }, 1000);
}

function isClassicUI() {
    return ['/classic/', 'priceFxWeb.html'].some(pathSubstring => window.location.pathname.includes(pathSubstring));
}

function applyEnvironmentColour(count = 0) {
    const colour = sessionStorage.getItem("environmentColour");
    const partition = sessionStorage.getItem("pfx_partition");
    if (colour && !isColourWhite(colour)) {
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
                const godfatherAppHeader = getGodfatherHeader();
                const tablePagination = document.getElementsByClassName("pfxui-table-grid-pagination")[0];
                const footerHeight = (unityLabelOption === "footer") ? footerHeightWithLabel : footerHeightWithoutLabel

                if (godfatherAppHeader && partition) {
                    godfatherAppHeader.style.backgroundColor = colour;
                    appendCssFile(godfatherCssFile)
                } else if (unityHeader && partition) {
                    unityHeader.firstElementChild.style.borderBottom = "0px"
                    unityHeader.firstElementChild.style.outline = "4px solid " + colour

                    const footerStyle = `${footerHeight} solid ${colour}`;
                    document.querySelector("body").style.borderBottom = footerStyle
                    if (tablePagination) {
                        tablePagination.style.borderBottom = footerStyle
                    }
                } else if (unityAppHeader && partition) {
                    insertDiv(unityAppHeader, colour)
                    document.getElementById("root").style.borderBottom = `${colour} solid ${footerHeight}`;
                } else if (count < envLoopCount) {
                    applyEnvironmentColour(count + 1);
                }
                if (partition) {
                    insertUnityPartitionLabel(colour, partition)
                }
            }, envLoopWait)
        }
    } else if (colour && !isClassicUI()) {
        setTimeout(() => {
            if (partition) {
                let success = insertUnityPartitionLabel(colour, partition)
                if (!success) {
                    applyEnvironmentColour(count + 1);
                }
            } else if (count < envLoopCount) {
                applyEnvironmentColour(count + 1);
            }
        }, envLoopWait)
    } else if (!colour) {
        if (partition) {
            fetchPartitionInfo(partition).then(partitionInfo => verifyEnvColour(partition, partitionInfo.loginName))
        } else {
            setTimeout(() => {
                applyEnvironmentColour(count + 1)
            }, envLoopWait)
        }
    }
}

function addListeners() {
    window.addEventListener("hashchange", () => applyEnvironmentColour())

    onMessage.addListener((request, sender, sendResponse) => {
        if (request.message === "DO_LOGIN") {
            const {partition, username, password, colour} = request;
            if (isClassicUI() && !document.hasFocus()) {
                emulateLogin(username, partition, password, colour);
            } else {
                doLogin(username, partition, password, colour);
            }
            sendResponse({done: true})

        } else if (request.message === "CLEAR_PFX_SESSION") {
            localStorage.removeItem("pfx_auth_session")

        } else if (request.message === "ECHO") {
            isLoginPage = isloginPage()
            sendResponse({echo: isLoginPage, domain: window.location.host})
        }
    });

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

function doLogin(username, partition, password, colour) {
    let classic = isClassicUI();
    if (partition == "*") {
        partition = prompt("Please enter partition name", "");
    }

    let usernameElement = document.getElementsByName("username")[0]
    let partitionElement = document.getElementsByName("partition")[0]
    let passwordElement = document.getElementsByName("password")[0]

    try {
        if (classic) {
            usernameElement.value = username;
            partitionElement.value = partition;
            passwordElement.value = password;
            // Auto-Login
            const enterKeyPress = new KeyboardEvent("keypress", {bubbles: true, cancelable: true, keyCode: 13});
            const loginButton = document.querySelector('input[name="password"]');
            loginButton.dispatchEvent(enterKeyPress);

        } else {
            fillInput(usernameElement, username)
            fillInput(partitionElement, partition)
            fillInput(passwordElement, password)
            const elements = [usernameElement, partitionElement, passwordElement];
            // Must interact with form fields otherwise form is submitted empty
            for (let el of elements) {
                const event = document.createEvent('HTMLEvents');
                event.initEvent('input', true, true);
                el.dispatchEvent(event);
            }
            const loginButton = document.getElementById("pfxui-login__submit-button") ?? document.querySelector("button[type=submit]");
            loginButton.click();
        }
        toggleLoader(true, classic)

    } catch (err) {
    }

    if (colour) {
        sessionStorage.setItem("environmentColour", colour);
        applyEnvironmentColour();
    }
}

function fillInput(input, value) {
    const  nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    nativeInputValueSetter.call(input, value);

    const ev = new Event('input', { bubbles: true});
    input.dispatchEvent(ev);
}

function insertUnityPartitionLabel(colour, partition) {
    let newNode = document.createElement("div")

    if (unityLabelOption === "hidden") {
        return
    } else if (unityLabelOption === "footer") {
        newNode = createFooterLabel(colour, partition)
    } else {
        const labelElement = document.getElementById(unityPartitionLabel)
        const emberMenu = document.querySelector("div.pfx-app-header__actions.slds-p-left_large")
        const menu = document.querySelector("ul.ucMenu.ucMenu--position-right")

        if (isGodFather()) {
            if(!!!emberMenu){
                newNode.style.paddingTop = "10px"
            }
            newNode.style.textShadow = "darkslategrey 1px 1px"
        } else {
            newNode.style.backgroundColor = isColourWhite(colour) ? "" : colour
        }
        newNode.style.cursor = "default"
        newNode.style.minWidth = labelMinWidth
        newNode.style.textAlign = "center"
        newNode.style.margin = "0 -8px 0 auto"
        newNode.style.zIndex = "999"
        newNode.style.whiteSpace = "nowrap"
        newNode.innerHTML = `<p style="padding: 10px">${partition}</p>`
        newNode.id = unityPartitionLabel
        if (isHexColourDark(colour)) {
            newNode.style.color = "white"
        }

        if (!labelElement) {
            if (menu) {
                // Present on 7.2
                let menuBar = document.querySelector("#root > div.sharedAppHeader > ul.ant-menu.ant-menu-light.ucMenu.ucMenu--position-right.ucMenu--mode-horizontal.ant-menu-root.ant-menu-horizontal")
                if (menuBar) {
                    menu.style.margin = "unset"
                }
                // Present on 6.2
                menuBar = document.querySelector("#root > div.sharedAppHeader > ul.ant-menu.ucMenu.ucMenu--position-right.ucMenu--type-horizontal.ant-menu-light.ant-menu-root.ant-menu-vertical")
                if (menuBar) {
                    menu.style.marginLeft = "20px"
                }
                // Present on 5.4
                menuBar = document.querySelector("#root > div > div > ul.ant-menu.ucMenu.ucMenu--position-right.ucMenu--type-horizontal.ant-menu-light.ant-menu-root.ant-menu-vertical")
                if (menuBar) {
                    menu.style.marginLeft = "20px"
                }

                insertBefore(newNode, menu)

            } else if (emberMenu) {
                let emberMenuStyle = getComputedStyle(emberMenu.parentElement.parentElement)
                if (emberMenuStyle.height) {
                    newNode.style.height = emberMenuStyle.height
                    newNode.style.lineHeight = emberMenuStyle.height
                    newNode.firstChild.style.padding = "0 10px"
                }
                insertBefore(newNode, emberMenu)
            }
        }
    }

    if (document.getElementById(unityPartitionLabel) && newNode) {
        fetchExtraInformation(newNode, partition)
        return true
    } else {
        return false
    }
}

async function fetchExtraInformation(node, partition) {
    partitionInfo = await fetchPartitionInfo(partition)
    let paragraphChildNode = node.childNodes[0]
    paragraphChildNode.style.fontSize = "12px"
    const extraInfo = `${partitionInfo?.loginName} • Version: ${partitionInfo?.extendedData?.Release}`

    if (partitionInfo) {
        if (unityLabelOption === "full" || unityLabelOption === "footer") {
            paragraphChildNode.innerText += " • " + extraInfo
        } else {
            if (node.classList[0]?.includes("app-header")) {  //FIXME Remove hack for ember pages once all modules are released in react
                const notificationBar = document.getElementsByClassName("slds-notify slds-notify_alert slds-theme_alert-texture slds-theme_offline")[0]
                notificationBar.onmouseover = notificationBar.onmouseout = function handler(event) {
                    if (event.type === 'mouseover') {
                        node.style.minWidth = null
                        paragraphChildNode.innerText = extraInfo
                    } else if (event.type === 'mouseout') {
                        node.style.minWidth = labelMinWidth
                        paragraphChildNode.innerText = partition
                    }
                }
            } else {
                paragraphChildNode.onmouseover = paragraphChildNode.onmouseout = function handler(event) {
                    if (event.type === 'mouseover') {
                        node.style.minWidth = null
                        paragraphChildNode.innerText = extraInfo
                    } else if (event.type === 'mouseout') {
                        node.style.minWidth = labelMinWidth
                        paragraphChildNode.innerText = partition
                    }
                }
            }
        }
    }
    verifyEnvColour(partition, partitionInfo.loginName)
}


function verifyEnvColour(partition, username) {
    const colour = sessionStorage.getItem("environmentColour");
    let data = {
        url: window.location.host,
        username,
        partition
    }
    sendMessage({"message": "VERIFY_ENVIRONMENT", data}, res => {
        if (res?.data && colour !== res.data.colour) {
            sessionStorage.setItem("environmentColour", res.data.colour);
            document.getElementById(unityPartitionLabel)?.remove()
            applyEnvironmentColour();
        }
    });
}

async function fetchPartitionInfo(partition) {
    let url = window.location.origin + "/pricefx/" + partition + "/login/extended"
    try {
        const res = await fetch(url).then(x => x.json())
        return res?.response?.data[0]
    } catch (e) {
        console.error(e)
    }
}

function isloginPage() {
    const isLoginUrl = window.location.hash.includes("login");
    const isClassicLogin = document.getElementById("pfx-login-section");
    const isUnityLogin = document.getElementsByClassName("pfxui-login").length > 0 || !!document.getElementById("LoginForm:username");
    return isLoginUrl && (isClassicLogin || isUnityLogin);

}

function getSessions(cb) {
    sendMessage({"message": "GET_SESSIONS"}, (res) => {
        if (res?._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions

            cb()
        }
    })
}

function insertAfter(newNode, existingNode) {
    existingNode.parentNode.insertBefore(newNode, existingNode.nextSibling);
}

function insertBefore(newNode, existingNode) {
    existingNode.parentNode.insertBefore(newNode, existingNode);
}

function insertDiv(element, colour) {
    if (!document.getElementById("borderDiv")) {
        let height = 4
        let borderDiv = document.createElement("div")
        borderDiv.id = "borderDiv"
        borderDiv.style.height = height + "px"
        borderDiv.style.width = "100%"
        borderDiv.style.background = colour
        borderDiv.style.top = "0"
        borderDiv.style.left = "0"
        borderDiv.style.position = "absolute"
        borderDiv.style.marginTop = element.offsetHeight - height + "px"

        document.body.appendChild(borderDiv)
        // insertAfter(borderDiv, element)
    }
}

function createFooterLabel(colour, partition) {
    if (!document.getElementById(unityPartitionLabel)) {
        let height = 18
        let footerDiv = document.createElement("div")
        footerDiv.id = unityPartitionLabel
        footerDiv.style.height = height + "px"
        footerDiv.style.width = "100%"
        footerDiv.style.background = colour
        footerDiv.style.bottom = "0"
        footerDiv.style.left = "0"
        footerDiv.style.position = "absolute"
        footerDiv.style.marginBottom = "1px"
        footerDiv.style.textAlign = "center"
        footerDiv.innerHTML = `<p>${partition}</p>`
        if (isHexColourDark(colour)) {
            footerDiv.style.color = "white"
        }
        document.body.appendChild(footerDiv)

        return footerDiv
    }
}

(() => {
    let interval = setInterval(() => {
        if (!runOnce) {
            runOnce = true
            addListeners()
            checkLoginPage()
        }
        if (_decryptedSessions !== null) {
            clearInterval(interval)
            applyEnvironmentColour()
        }
    }, 500)
})();

const godfatherCssFile = "css/godfather.css"

function appendCssFile(filePath) {
    const link = document.createElement("link");
    link.href = chrome.extension.getURL(filePath);
    link.type = "text/css";
    link.rel = "stylesheet";
    document.getElementsByTagName("head")[0].appendChild(link);
}

const getGodfatherHeader = () => {
    const reactHeader = document.getElementsByClassName("ucAppHeader")[0];
    const emberHeader = document.querySelector("#pfx-page-header>div:nth-of-type(1)")
    return reactHeader ?? emberHeader
}

const isGodFather = () => {
    return !!getGodfatherHeader()
}