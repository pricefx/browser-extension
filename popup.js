const {local} = chrome.storage;
const {sendMessage} = chrome.runtime;
let unityUri = "/app/#/login";
let classicUri = "/classic/priceFxWeb.html";
let _decryptedSessions = null;

const deauth = document.getElementById("deauth")
deauth.addEventListener("click", () => {
    sendMessage({message: "DEAUTH"}, null, (res) => {

        // if decrypted session json cleared, reload popup
        if (res.deauth) {
            init();
        }
    })
});

init();
function init() {
    // chrome.browserAction.setBadgeText({text: "2"})
    sendMessage({"message": "GET_SESSIONS"}, null, (res) => {
        if (res._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;

        } else if (res._encryptedSessions) {
            window.location = "/auth.html"
        }

        draw();

    })
}

function draw() {
    if (_decryptedSessions) {
        const sessionObj = JSON.parse(_decryptedSessions);
        if (sessionObj.length > 0) {
            document.getElementById("no-options").style.display = "none";
            document.getElementById("options").style.display = "block";
            drawAutoLoginLinks(sessionObj);
        }
    } else {
        document.getElementById("deauth-div").style = "min-width: 24px";
        document.getElementById("deauth-div").innerHTML = "";
        document.getElementById("no-options").style.display = "block";
        document.getElementById("options").style.display = "none";
    }
}

function updateUris(items) {
    if (items.autoLaunchUris) {
        classicUri = items.autoLaunchUris.classic ? items.autoLaunchUris.classic : classicUri;
        unityUri = items.autoLaunchUris.unity ? items.autoLaunchUris.unity : unityUri;
    }
}

function sortKeys(settingsMap) {
    const ordered = {};
    Object.keys(settingsMap).sort().forEach(key => {
        ordered[key] = settingsMap[key];
    });
    return ordered;
}   

function hoistWildcardUrls(settingsMap) {
    const wildcard = "*";
    if (settingsMap[wildcard] && settingsMap[wildcard].length > 0) {
        const moveToTop = {[wildcard]: [...settingsMap[wildcard]]};
        delete settingsMap[wildcard];
        settingsMap = {...moveToTop, ...settingsMap};
    }
    return settingsMap;
}

function drawAutoLoginLinks(sessions) {
    let groupedSessions = groupByUrl(sessions);
    groupedSessions = sortKeys(groupedSessions);
    let tableBody = document.getElementById("auto-launch-table-body");

    for (const key in groupedSessions) {
        if (groupedSessions.hasOwnProperty(key)) {
            const row = tableBody.insertRow();
            const cell1 = row.insertCell(0);
            cell1.colSpan = 3;
            cell1.innerHTML = key;
            cell1.style.fontWeight = 'bold';
            cell1.style.fontSize = '1.5em';
            // cell1.style.paddingTop = '0.5em';

            for (const setting of groupedSessions[key]) {
                const {url, partition, username, password, colour} = setting;
                const row = tableBody.insertRow();
                const cell1 = row.insertCell(0);
                const cell2 = row.insertCell(1);
                const cell3 = row.insertCell(2);

                let data =  btoa(JSON.stringify(setting));

                cell1.innerHTML = `<button type="image" class="button classic-button auto-launch-button" data="${data}" src="classic_32.png" style="color: #4677A1;padding: 4px 4px">Classic</button>`;
                cell2.innerHTML = `<button type="image" class="button unity-button auto-launch-button" data="${data}" src="unity_32.png" style="color: #47b8e6;padding: 4px 8px">Unity</button>`;
                cell3.innerText = `${partition} / ${username}`;
                cell3.className = "auto-launch-label";
                cell3.style.backgroundImage = `linear-gradient(to top, ${colour}66 34%, transparent 34%, transparent 100%`;
            }
        }
    }
    let autoLaunchButtons = document.getElementsByClassName("auto-launch-button");
    for (button of autoLaunchButtons) {
        const ui = button.classList.contains("classic-button") ? "classic" : "unity";
        const data = button.getAttribute("data");

        button.addEventListener("click", () => {
            chrome.runtime.sendMessage({
                "message":"LAUNCH_NEW_WINDOW",
                data,
                ui
            });
        })
    }
}

function groupByUrl(xs) {
    const key = "url";
    return xs.reduce(function(rv, x) {
        const domain = removeTrailingSlash(removeProtocol(x[key]));
        (rv[domain] = rv[domain] || []).push(x);
        return rv;
    }, {});
};

function removeProtocol(url) {
    const protocol = "https://";
    return url.includes(protocol) ? url.slice(protocol.length) : url;
}

function removeTrailingSlash(url) {
    return url.charAt(url.length - 1) === "/" ? url.slice(0, url.length - 1) : url;
}