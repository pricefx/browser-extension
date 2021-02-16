const {sendMessage} = chrome.runtime;

const deauth = document.getElementById("deauth");
const filterInput = document.getElementById("filter-input");
let unityUri = "/app/#/login";
let classicUri = "/classic/priceFxWeb.html";
let _decryptedSessions = null;
let multiLaunch = false
let sessionObj
let contextSessions
let checkCtxInterval

init();

function init() {
    addListeners();
    displayVersion(document.getElementById("version"))

    sendMessage({"message": "GET_SESSIONS"}, res => {
        if (res?._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;
            draw();
            checkPfxContext();
            checkCtxInterval = setInterval(checkPfxContext, 1000)
            filterInput.focus()
            setPopupWidth()

        } else if (res?._encryptedSessions) {
            window.location = "/html/auth.html"
        }
    })
}

function addListeners() {
    deauth.addEventListener("click", () => {
        sendMessage({message: "DEAUTH"}, (res) => {
            // if decrypted session json cleared, reload popup
            if (res && res.success) {
                init();
            }
        })
    });
    window.addEventListener("keyup", event => {
        if (multiLaunch && event.key === "Control" || event.key === "Meta") {
            window.close()
        }
    })
    filterInput.addEventListener("input", () => {
        draw(filterInput.value)
        drawContextLoginLinks(filterLogins(contextSessions, filterInput.value))
    })
}

function draw(filter) {
    if (_decryptedSessions) {
        sessionObj = sessionObj || JSON.parse(_decryptedSessions);
        if (sessionObj.length > 0) {
            document.getElementById("no-options").classList.add("hidden");
            document.getElementById("options").classList.remove("hidden");
            drawAutoLoginLinks(sessionObj, filter);
        }
    } else {
        document.getElementById("deauth-div").style = "min-width: 24px";
        document.getElementById("deauth-div").innerHTML = "";
        document.getElementById("no-options").classList.remove("hidden");
        document.getElementById("options").classList.add("hidden");
    }
}

function sortKeys(settingsMap) {
    const ordered = {};
    Object.keys(settingsMap).sort().forEach(key => {
        ordered[key] = settingsMap[key];
    });
    return ordered;
}

function drawAutoLoginLinks(sessions, filter) {
    let groupedSessions = groupByUrl(sessions, filter);
    groupedSessions = sortKeys(groupedSessions);
    let tableBody = document.getElementById("auto-launch-table-body");
    tableBody.innerHTML = ""

    let firstDomainLabel = true;
    for (const key in groupedSessions) {
        if (groupedSessions.hasOwnProperty(key)) {
            const row = tableBody.insertRow();
            const cell1 = row.insertCell(0);
            cell1.colSpan = 3;
            cell1.textContent = key;
            cell1.className = "domain-row";

            if (!firstDomainLabel) {
                cell1.classList.add("domain-row-padding")
            }
            firstDomainLabel = false;

            for (const setting of groupedSessions[key]) {
                const {partition, username, colour, classicUri, unityUri} = setting;
                const row = tableBody.insertRow();
                const cell1 = row.insertCell(0);
                const cell2 = row.insertCell(1);
                const cell3 = row.insertCell(2);

                let data = btoa(JSON.stringify(setting));

                let classicButton = `<button type="image" class="button classic-button auto-launch-button" data="${data}" src="classic_32.png" style="color: #4677A1;padding: 4px 4px">Classic</button>`;
                let classicButtonElement = stringToElement(classicButton)
                cell1.appendChild(classicButtonElement)

                let unityButton = `<button type="image" class="button unity-button auto-launch-button" data="${data}" src="unity_32.png" style="color: #47b8e6;padding: 4px 8px">Unity</button>`;
                let unityButtonElement = stringToElement(unityButton)
                cell2.appendChild(unityButtonElement);

                cell3.textContent = partition + " / " + username
                cell3.className = "auto-launch-label";
                cell3.style.backgroundImage = `linear-gradient(to top, ${colour}66 34%, transparent 34%, transparent 100%`;

                if (classicUri) {
                    showUriLabel(classicButtonElement, cell3, classicUri)
                }
                if (unityUri) {
                    showUriLabel(unityButtonElement, cell3, unityUri)
                }
            }
        }
    }
    let autoLaunchButtons = document.getElementsByClassName("auto-launch-button");
    for (const button of autoLaunchButtons) {
        const ui = button.classList.contains("classic-button") ? "classic" : "unity";
        const data = button.getAttribute("data");

        button.addEventListener("click", e => {
            const { shiftKey, ctrlKey, metaKey } = e
            const event = {
                shiftKey,
                ctrlKey,
                metaKey
            }
            multiLaunch = ctrlKey
            sendMessage({
                "message": "LAUNCH_NEW_WINDOW",
                data,
                ui,
                event
            }, () => {
                if (!e.ctrlKey && !e.metaKey)
                    window.close()
            });
        })

        button.addEventListener("mousedown", e => {
            e.preventDefault()
            if (e.button === 1) {
                const event = {
                    ctrlKey: true
                }
                sendMessage({
                    "message": "LAUNCH_NEW_WINDOW",
                    data,
                    ui,
                    event
                });
            }
        })
    }
}

function checkPfxContext() {
    chrome.tabs.query({'active': true, lastFocusedWindow: true}, tabs => {
        chrome.tabs.sendMessage(tabs[0].id, {"message": "ECHO"}, res => {
            if (!chrome.runtime.lastError) {
                if (res?.echo) {
                    if (checkCtxInterval) {
                        clearInterval(checkCtxInterval)
                    }
                    if (_decryptedSessions) {
                        contextSessions = filterByDomain(res.domain, JSON.parse(_decryptedSessions));
                        if (contextSessions?.length > 0) {
                            drawContextLoginLinks(contextSessions);
                        }
                    }
                }
            } else {
                console.log("chrome.runtime.lastError:", chrome.runtime.lastError)
            }
        });
    });
}

function drawContextLoginLinks(sessions) {
    let finalRow = null;
    let tableBody = document.getElementById("auto-launch-table-body");

    for (const [index, session] of sessions.entries()) {
        let row = tableBody.insertRow(index);
        const cell1 = row.insertCell(0);
        const cell2 = row.insertCell(1);
        let data = btoa(JSON.stringify(session));

        cell1.colSpan = 2;
        let contextLoginButton = `<button class="button auto-launch-button context-login-button" data="${data}">Login</button>`;
        cell1.appendChild(stringToElement(contextLoginButton));
        cell1.className = "domain-row";
        cell1.style.textAlign = "center";

        cell2.className = "auto-launch-label";
        cell2.textContent = session.partition + " / " + session.username;
        cell2.style.backgroundImage = `linear-gradient(to top, ${session.colour}66 34%, transparent 34%, transparent 100%`;

        finalRow = index;
    }
    let row = tableBody.insertRow(finalRow + 1);
    row.style.height = "1.5em";

    let loginButtons = document.getElementsByClassName("context-login-button");
    for (const button of loginButtons) {
        let data = button.getAttribute("data");
        data = JSON.parse(atob(data));

        button.addEventListener("click", () => {
            chrome.tabs.query({'active': true, 'lastFocusedWindow': true}, tabs => {
                const request = {
                    "message": "DO_LOGIN",
                    ...data
                };
                chrome.tabs.sendMessage(tabs[0].id, request);
            });
            window.close();
        })
    }
}

function stringToElement(string) {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(string, "text/html");
    return parsed.getElementsByTagName("body")[0];
}

function setPopupWidth() {
    setTimeout(() => {
        let width = document.body.clientWidth
        document.body.style.width = width + "px"
    }, 500)
}

function filterLogins(sessions, filter) {
    if (filter) {
        sessions = sessions.filter(session =>
            session.url.toLowerCase().includes(filter.toLowerCase()) || session.partition.toLowerCase().includes(filter.toLowerCase())
        )
    }
    return sessions
}

function showUriLabel(element, labelElement, hoverText) {
    let label = labelElement.textContent
    element.addEventListener("mouseover", () => {
        labelElement.textContent = hoverText
    })
    element.addEventListener("mouseout", () => {
        labelElement.textContent = label

    })
}