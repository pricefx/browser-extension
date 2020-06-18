const {sendMessage} = chrome.runtime;

const deauth = document.getElementById("deauth");
let unityUri = "/app/#/login";
let classicUri = "/classic/priceFxWeb.html";
let _decryptedSessions = null;
let multiLaunch = false

init();

function init() {
    addListeners();

    sendMessage({"message": "GET_SESSIONS"}, (res) => {
        if (res && res._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;

            draw();
            checkPfxContext();

        } else if (res && res._encryptedSessions) {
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
}

function draw() {
    if (_decryptedSessions) {
        const sessionObj = JSON.parse(_decryptedSessions);
        if (sessionObj.length > 0) {
            document.getElementById("no-options").classList.add("hidden");
            document.getElementById("options").classList.remove("hidden");
            drawAutoLoginLinks(sessionObj);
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

function drawAutoLoginLinks(sessions) {
    let groupedSessions = groupByUrl(sessions);
    groupedSessions = sortKeys(groupedSessions);
    let tableBody = document.getElementById("auto-launch-table-body");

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
                const {partition, username, colour} = setting;
                const row = tableBody.insertRow();
                const cell1 = row.insertCell(0);
                const cell2 = row.insertCell(1);
                const cell3 = row.insertCell(2);

                let data = btoa(JSON.stringify(setting));

                let classicButton = `<button type="image" class="button classic-button auto-launch-button" data="${data}" src="classic_32.png" style="color: #4677A1;padding: 4px 4px">Classic</button>`;
                cell1.appendChild(stringToElement(classicButton)[0]);
                let unityButton = `<button type="image" class="button unity-button auto-launch-button" data="${data}" src="unity_32.png" style="color: #47b8e6;padding: 4px 8px">Unity</button>`;
                cell2.appendChild(stringToElement(unityButton)[0]);
                cell3.textContent = partition + " / " + username;
                cell3.className = "auto-launch-label";
                cell3.style.backgroundImage = `linear-gradient(to top, ${colour}66 34%, transparent 34%, transparent 100%`;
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
    chrome.tabs.query({'active': true, 'lastFocusedWindow': true}, tabs => {
        chrome.tabs.sendMessage(tabs[0].id, {"message": "ECHO"}, res => {
            if (!chrome.runtime.lastError) {
                if (res && res.echo && _decryptedSessions) {
                    let contextSessions = filterByDomain(res.domain, JSON.parse(_decryptedSessions));
                    if (contextSessions && contextSessions.length > 0)
                        drawContextLoginLinks(contextSessions);
                }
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
        cell1.appendChild(stringToElement(contextLoginButton)[0]);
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
    return parsed.getElementsByTagName("body");
}