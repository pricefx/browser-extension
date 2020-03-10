const {local} = chrome.storage;
const {sendMessage} = chrome.runtime;

const confluenceURL = "https://pricefx.atlassian.net/wiki/spaces/LEARN/pages/61898838/Pricefx+Auto-Launch+Vault+Browser+Extension#PricefxAuto-LaunchVault(BrowserExtension)-Configuration";
const resetButton = document.querySelector('button.reset');
const submitButton = document.querySelector('button.submit');
const addButton = document.querySelector('button.add');
const toggleJsonButton = document.querySelector('button.json');
const tableBody = document.getElementById('session-data-body');
const textarea = document.querySelector('textarea');
const loadJson = document.querySelector('button#load-json');
const copyJson = document.querySelector('button#copy-settings');
const pw1 = document.getElementById("password-1");
const pw2 = document.getElementById("password-2");
const defaultClassicUriValue = "/classic/priceFxWeb.html";
const defaultUnityUriValue = "/app/#/login";
const adblock = document.getElementById('ad-block');
const classicUriInput = document.getElementById('classic-uri');
const unityUriInput = document.getElementById('unity-uri');
const confluenceLink = document.getElementById('confluence-link');

submitButton.addEventListener('click', saveChanges);
resetButton.addEventListener('click', reset);
addButton.addEventListener('click', add);
toggleJsonButton.addEventListener('click', () => toggleJson());
loadJson.addEventListener('click', loadFromJson);
copyJson.addEventListener('click', copyJsonToClipboard);
adblock.addEventListener('change', () => toggleOrSetAdblock());
confluenceLink.addEventListener('click', () => window.open(confluenceURL));

let _decryptedSessions = null;

init();

function init() {
    pw1.value = "";
    pw2.value = "";
    if ("activeElement" in document) {
        document.activeElement.blur();
    }

    sendMessage({"message": "GET_SESSIONS"}, (res) => {
        if (res && res._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;

        } else if (res && res._encryptedSessions) {
            window.location = "/html//auth.html"
        }

        loadChanges();
    })
}

function toggleOrSetAdblock(set = false) {
    let checkedClass = "ant-checkbox-checked";
    if (set || adblock.checked) {
        adblock.parentElement.classList.add(checkedClass)
    } else {
        adblock.parentElement.classList.remove(checkedClass)
    }
}

window.addEventListener('keypress', e => {
    if (e.key === "Enter") {
        if (document.activeElement === pw1 || document.activeElement === pw2)
            saveChanges()
    }
});

function validatePassword() {
    let password = null;

    if (pw1.value === "") {
        message("error", "Encryption password required to save configuration");

    } else if (pw1.value !== pw2.value) {
        message("error", "Passwords do not match!");

    } else if (pw1.value.length < 8) {
        message("error", "Minimum password length is 8");

    } else {
        password = pw1.value;
    }

    return password;
}

function saveChanges() {
    const password = validatePassword();
    if (password) {
        const tbody = document.getElementById('session-data-body');
        let dupeCheck = [];
        let data = [];

        for (let row of tbody.rows) {
            let rowData = {};

            for (let cell of row.cells) {
                let inputElement = cell.children[0];
                if (inputElement && inputElement.nodeName === "INPUT") {
                    rowData[cell.children[0].name] = cell.children[0].value;
                }
            }

            if (Object.keys(rowData).length > 0) {
                //if url + partition + username are empty -> omit row
                if (rowData.url !== "" || rowData.partition !== "" || rowData.username !== "") {
                    const sessionKey = rowData.url + rowData.partition + rowData.username;

                    if (dupeCheck.indexOf(sessionKey) >= 0) {
                        message("error", `Error, Duplicate entries for [${rowData.url}] [${rowData.partition}] [${rowData.username}]`, 8000)
                        return null;
                    }
                    dupeCheck.push(rowData.url + rowData.partition + rowData.username)
                    data.push(rowData);
                }
            }
        }

        const sessions = JSON.stringify(data);

        const autoLaunchSettings = {
            classic: document.getElementById('classic-uri').value.trim(),
            unity: document.getElementById('unity-uri').value.trim()
        };

        local.set({'autoLaunchUris': autoLaunchSettings});
        local.set({'adblock': adblock.checked});

        let request = {
            "message": "ENCRYPT",
            sessions,
            password,
            overwrite: false
        };

        sendMessage(request, res => {
            if (res && !res.success) {
                const overwriteMasterPassword = confirm("WARNING: New password does not match previously used master password.\nWould you like to OVERWRITE the master password ?");
                if (overwriteMasterPassword) {
                    request.overwrite = true;
                    sendMessage(request, (res) => {
                        if (res && res.success) {
                            message("success", "Configuration Saved!");
                            init();
                        }
                    })
                }
            } else if (res && res.success) {
                message("success", "Configuration Saved!");
                init();
            }
        });
    }
}

function loadChanges() {
    if (_decryptedSessions) {
        const sessionObj = JSON.parse(_decryptedSessions);

        if (sessionObj.length > 0) {
            populateSettingsTable(sessionObj);
            textarea.value = JSON.stringify(sessionObj, null, 2);
        } else {
            clearTable();
            addRow({}, 0);
        }
    } else {
        message("warn", "Configuration Not Found");
        addRow({}, 0);
    }

    local.get('adblock', ({adblock}) => {
        if (adblock) {
            document.getElementById('ad-block').checked = adblock;
            toggleOrSetAdblock(true)
        }
    });

    local.get('autoLaunchUris', ({autoLaunchUris}) => {
        let classicUriValue = defaultClassicUriValue;
        let unityUriValue = defaultUnityUriValue;

        if (autoLaunchUris) {
            classicUriValue = autoLaunchUris.classic ? autoLaunchUris.classic : classicUriValue;
            unityUriValue = autoLaunchUris.unity ? autoLaunchUris.unity : unityUriValue;
        }

        classicUriInput.value = classicUriValue;
        unityUriInput.value = unityUriValue;
    });
}

function reset() {
    classicUriInput.value = defaultClassicUriValue;
    unityUriInput.value = defaultUnityUriValue;
    adblock.checked = false;
    toggleOrSetAdblock();
    clearTable();
    clearJsonTextarea();
    toggleJson(true);
    addRow({}, 0)
}

function add() {
    const newRowIndex = document.getElementsByClassName("settingsRow").length + 1;
    const urlElement = addRow({}, newRowIndex);
    urlElement.childNodes[0].focus();
}

function toggleJson(set = false) {
    const jsonTable = document.getElementById("json-data");

    if (!set && jsonTable.classList.contains("hidden")) {
        jsonTable.classList.remove("hidden");
        toggleJsonButton.innerHTML = "Hide JSON";
    } else {
        jsonTable.classList.add("hidden");
        toggleJsonButton.innerHTML = "Show JSON";
    }
}

function loadFromJson() {
    try {
        const sessionObj = JSON.parse(textarea.value);

        if (!Array.isArray(sessionObj)) {
            throw {name: "notArray"};
        }

        if (sessionObj.length === 0
            || sessionObj[0].url === undefined
            || sessionObj[0].partition === undefined
            || sessionObj[0].username === undefined
        ) {
            throw {name: "SyntaxError"};
        }

        populateSettingsTable(sessionObj);
        toggleJson();
        message("success", "JSON config loaded", 2500, () =>
            message("warn", "You have unsaved changes!", 2500)
        );

    } catch (e) {
        // "SyntaxError" is also thrown if JSON.parse() tries to parse invalid JSON
        if (e.name === "SyntaxError") {
            message("error", "Error parsing JSON, check formatting")
        } else if (e.name === "notArray") {
            message("error", "Error, JSON must be an array")
        }
    }

}

function copyJsonToClipboard() {
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
}

function message(statusType, text, timeout = 3000, cb) {
    const successColour = "#43C59E";
    const warnColour = "#FFBA49";
    const errorColour = "#EF5B5B";

    if (statusType === "success")
        statusType = successColour;
    else if (statusType === "warn")
        statusType = warnColour;
    else if (statusType === "error")
        statusType = errorColour;

    const status = document.getElementById("status");
    status.innerText = text;
    status.style.background = statusType;
    status.classList.add("status-message");

    setTimeout(() => {
        status.classList.remove("status-message");
        if (cb) {
            setTimeout(() => cb(), 200)
        }
        status.innerText = "";
    }, timeout);
}

function populateSettingsTable(settings) {
    clearTable();
    for (const [index, setting] of settings.entries()) {
        addRow(setting, index)
    }
}

function clearTable() {
    tableBody.innerHTML = "";
}

function clearJsonTextarea() {
    textarea.value = "";
}

function addRow(rowData, index) {
    let rowID = `row-${index}`;
    let deleteButtonID = `delete-button-${index}`;

    const row = tableBody.insertRow(-1);
    const cell1 = row.insertCell(0);
    const cell2 = row.insertCell(1);
    const cell3 = row.insertCell(2);
    const cell4 = row.insertCell(3);
    const cell5 = row.insertCell(4);
    const cell6 = row.insertCell(5);

    row.id = rowID;
    row.className = "settingsRow";
    cell1.innerHTML = `<input class="ant-input row-cell" name="url" value="${rowData.url || ""}"/>`;
    cell2.innerHTML = `<input class="ant-input row-cell input-120" name="partition" value="${rowData.partition || ""}"/>`;
    cell3.innerHTML = `<input class="ant-input row-cell input-120" name="username" value="${rowData.username || ""}"/>`;
    cell4.innerHTML = `<input class="ant-input row-cell" type="password" name="password" style="width:80px"/>`;
    cell4.childNodes[0].value = rowData.password || "";
    cell5.innerHTML = `<input class="ant-input row-cell color-picker" type="color" name="colour" value="${getHexColor(rowData.colour)}" style="width:100%"/>`;
    cell6.innerHTML = `<button id="${deleteButtonID}" class="delete-button ant-btn ant-btn-danger-custom ml20 row-cell">X</button>`;

    document.getElementById(deleteButtonID).addEventListener("click", () => removeElement(rowID));
    return cell1;
}

function removeElement(elementId) {
    const element = document.getElementById(elementId);
    element.parentNode.removeChild(element);
}

//Convert css color name to hex
function getHexColor(colorStr) {
    if (!colorStr) return "#ffffff";

    const a = document.createElement('div');
    a.style.color = colorStr;
    const colors = window.getComputedStyle(document.body.appendChild(a))
        .color.match(/\d+/g)
        .map(a => parseInt(a, 10));

    document.body.removeChild(a);
    return (colors.length >= 3) ? '#' + (((1 << 24) + (colors[0] << 16) + (colors[1] << 8) + colors[2]).toString(16).substr(1)) : false;
}
