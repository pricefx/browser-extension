const storage = chrome.storage.local;
let unityUri = "/app/#/login";
let classicUri = "/classic/priceFxWeb.html";

storage.get('sessions', items => updateUI(items));
storage.get('autoLaunchUris', items => updateUris(items));

function updateUI(items) {
    if (items.sessions) {
        const sessionObj = JSON.parse(items.sessions);
        if (sessionObj.length > 0) {
            document.getElementById("no-options").style.display = "none";
            document.getElementById("options").style.display = "block";
            drawAutoLoginLinks(sessionObj);
        }
    } else {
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

function drawAutoLoginLinks(sessions) {
    const groupedSessions = groupBy(sessions, "url");
    let tableBody = document.getElementById("auto-launch-table-body");

    for (const key in groupedSessions) {
        if (groupedSessions.hasOwnProperty(key)) {
            const row = tableBody.insertRow();
            const cell1 = row.insertCell(0);
            cell1.colSpan = 3;
            cell1.innerHTML = key.replace("https://", "");
            cell1.style.fontWeight = 'bold';
            cell1.style.fontSize = '1.5em';
            cell1.style.paddingTop = '0.7em';

            for (const setting of groupedSessions[key]) {
                const {url, partition, username, password, colour} = setting;
                const row = tableBody.insertRow();
                const cell1 = row.insertCell(0);
                const cell2 = row.insertCell(1);
                const cell3 = row.insertCell(2);

                let data =  btoa(JSON.stringify(setting));

                cell1.innerHTML = `<input type="image" class="button classic-button auto-launch-button" data="${data}" src="classic_32.png" /*style="background-color: ${colour}"*//>`;
                cell2.innerHTML = `<input type="image" class="button unity-button auto-launch-button" data="${data}" src="unity_32.png" /*style="background-color: ${colour}"*//>`;
                cell3.innerHTML = `${partition} / ${username}`;
                cell3.className = "auto-launch-label";

                row.style.backgroundColor = `${colour}`;
            }
        }

    }
    let autoLaunchButtons = document.getElementsByClassName("auto-launch-button");
    for (button of autoLaunchButtons) {
        const ui = button.classList.contains("classic-button") ? "classic" : "unity";
        const data = button.getAttribute("data");

        button.addEventListener("click", () => {
            chrome.runtime.sendMessage({
                "message":"clicked_auto_launch",
                data,
                ui
            });
        })
    }
}

function groupBy(xs, key) {
    return xs.reduce(function(rv, x) {
        (rv[x[key]] = rv[x[key]] || []).push(x);
        return rv;
    }, {});
};

console.log("popup.js loaded");