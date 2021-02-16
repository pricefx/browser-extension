const {sync} = chrome.storage;
const {sendMessage, onMessage} = chrome.runtime;

const confluenceURL = "https://pricefx.atlassian.net/wiki/spaces/KB/pages/61898838/Pricefx+Auto-Launch+Vault+Browser+Extension";
const resetButton = document.querySelector('button.reset');
const submitButton = document.querySelector('button.submit');
const addButton = document.querySelector('button.add');
const tableBody = document.getElementById('session-data-body');
const textarea = document.querySelector('textarea');
const loadJson = document.querySelector('button#load-json');
const copyJson = document.querySelector('button#copy-settings');
const pw1 = document.getElementById("password-1");
const pw2 = document.getElementById("password-2");
const defaultClassicUriValue = "/classic/priceFxWeb.html";
const defaultUnityUriValue = "/app/#/login";
const adblockCheckbox = document.getElementById('ad-block');
const individualUris = document.getElementById('individual-uris');
const classicUriInput = document.getElementById('classic-uri');
const unityUriInput = document.getElementById('unity-uri');
const confluenceLink = document.getElementById('confluence-link');
const sideNavLinks = document.getElementsByClassName("sidenav-link")
const jsonTable = document.getElementById("json-data")
const partitionsTable = document.getElementById("partitions-table")
const saveForm = document.getElementById("save-form")
const uriOptions = document.getElementById("uri-options")
const options = document.getElementById("options-div")
const confirmPassword = document.getElementById("password-input-confirm")
const unityLabelInput = document.getElementById("unity-partition-label")

const checkedClass = "ant-checkbox-checked";

submitButton.addEventListener('click', saveChanges);
resetButton.addEventListener('click', reset);
addButton.addEventListener('click', add);
loadJson.addEventListener('click', loadFromJson);
copyJson.addEventListener('click', copyJsonToClipboard);
adblockCheckbox.addEventListener('change', () => toggleOrSetAdblock());
individualUris.addEventListener('change', () => toggleOrSetIndividualUris());
unityLabelInput.addEventListener('change', handleUnityLabelInputChange);
confluenceLink.addEventListener('mouseup', openConfluencePage);
for (let link of sideNavLinks) {
    link.addEventListener('click', handleOptionLink)
}

let _decryptedSessions = null;
let mustConfirmPassword = false
const storageMax = sync.QUOTA_BYTES ? sync.QUOTA_BYTES - 2400 : 100000
const chunkSize = (sync.QUOTA_BYTES_PER_ITEM || 8192 ) / 2

init();

function init() {
    displayVersion(document.getElementById("version"))
    pw1.value = "";
    pw2.value = "";
    if ("activeElement" in document) {
        document.activeElement.blur();
    }

    sendMessage({"message": "GET_SESSIONS"}, (res) => {
        if (res && res._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;

        } else if (res && res._encryptedSessions) {
            window.location = "/html/auth.html"
        }

        loadChanges();
    })

    let windowHash = window.location.hash.replace("#", "") || "partitions"
    let link = [...sideNavLinks].find(x => x.name === windowHash)
    link.classList.add("active-option-link")
    doLinkAction(windowHash)
    updateSpacedUsed()
}

function updateSpacedUsed() {
    sync.getBytesInUse(null, data => {
        if (data !== undefined && data !== null) {
            let percentUsed = (data / storageMax * 100).toFixed(1) + "%"
            document.getElementById("barStatus").style.width = percentUsed
            document.getElementById("storage-usage-text").innerText = " " + percentUsed
        }
    })
}

function handleOptionLink(e) {
    for (let link of sideNavLinks) {
        link.classList.remove("active-option-link")
    }
    e.target.classList.add("active-option-link")
    doLinkAction(e.target.name)
}

function doLinkAction(link) {
    const partitonElements = [partitionsTable, saveForm, uriOptions]
    switch(link.toLowerCase()) {
        case "partitions":
            hideElements([jsonTable, options])
            showElements(partitonElements)
            break;
        case "json":
            showElements([jsonTable])
            hideElements([...partitonElements, options])
            break;
        case "options":
            hideElements([jsonTable])
            hideElements(partitonElements)
            showElements([options])
            break;
        default:
    }
}

function showElements(e) {
    for (let i of e) {
        i.classList.remove("hidden")
    }
}

function hideElements(e) {
    for (let i of e) {
        i.classList.add("hidden")
    }
}

onMessage.addListener((request, sender, sendResponse) => {
    if (request.message === "ENCRYPT_CALLBACK") {
        if (request.success) {
            message("success", "Configuration Saved!");
            init();
        } else {
            let error = JSON.parse(request.error).message
            message("error", error, 8000);
            console.error(error)
        }
    }
    return false
})

function toggleOrSetAdblock(set = false) {
    if (set || adblockCheckbox.checked) {
        adblockCheckbox.parentElement.classList.add(checkedClass)
    } else {
        adblockCheckbox.parentElement.classList.remove(checkedClass)
    }
    if (!set) {
        sync.set({adblock: adblockCheckbox.checked}, () => message("success", "Saved!", 1500))
    }
}

function handleUnityLabelInputChange() {
    console.log("unityLabelInput.value:", unityLabelInput.value)
    sync.set({unityLabel: unityLabelInput.value}, () => message("success", "Saved!", 1500))
}

function toggleOrSetIndividualUris(set = false) {
    if (set || individualUris.checked) {
        individualUris.parentElement.classList.add(checkedClass)
        if (_decryptedSessions) {
            const sessionObj = JSON.parse(_decryptedSessions);
            for (let row of sessionObj) {
                row.classicUri = row.classicUri || ""
                row.unityUri = row.unityUri || ""
            }
            _decryptedSessions = JSON.stringify(sessionObj)
            textarea.value = JSON.stringify(sessionObj, null, 2)
            loadChanges(false)
        }
        setColumnHeaders(["Classic URI", "Unity URI", "Copy", "Delete"])
    } else {
        individualUris.parentElement.classList.remove(checkedClass)
        if (_decryptedSessions) {
            const sessionObj = JSON.parse(_decryptedSessions);
            for (let row of sessionObj) {
                delete row.classicUri
                delete row.unityUri
            }
            _decryptedSessions = JSON.stringify(sessionObj)
            textarea.value = JSON.stringify(sessionObj, null, 2)
            loadChanges(false)
        }
        setColumnHeaders(["Copy", "Delete", "", ""])
    }
}

function setColumnHeaders(headers) {
    document.getElementById("col-6-header").innerText = headers[0]
    document.getElementById("col-7-header").innerText = headers[1]
    document.getElementById("col-8-header").innerText = headers[2]
    document.getElementById("col-9-header").innerText = headers[3]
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

    } else if (pw1.value !== pw2.value && mustConfirmPassword) {
        message("error", "Passwords do not match!");

    } else if (pw1.value.length < 8) {
        message("error", "Minimum password length is 8");

    } else {
        password = pw1.value;
    }

    return password;
}

function dataFromRow(row, dupeCheck = []) {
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
                const sessionKey = rowData.url + rowData.partition + rowData.username + (rowData.classicUri || "classicIsEmpty") + (rowData.unityUri || "unityIsEmpty");

                let result = {
                    rowData
                }

                if (dupeCheck.indexOf(sessionKey) < 0) {
                    result.dupeCheck = sessionKey
                }

                return result
            }
        }

}

function saveChanges() {
    const password = validatePassword();
    if (password) {
        const tbody = document.getElementById('session-data-body');
        let duplicatesList = [];
        let data = [];

        for (let row of tbody.rows) {
            const {rowData, dupeCheck} = dataFromRow(row, duplicatesList)
            if (!dupeCheck) {
                message("error", `Error, Duplicate entries for [${rowData.url}] [${rowData.partition}] [${rowData.username}]`, 8000)
                return
            } else {
                duplicatesList.push(dupeCheck)
                data.push(rowData)
            }
        }

        const sessions = JSON.stringify(data);
        const autoLaunchSettings = {
            classic: document.getElementById('classic-uri').value.trim(),
            unity: document.getElementById('unity-uri').value.trim(),
            setIndividual: individualUris.checked
        };

        sync.set({
            autoLaunchUris: autoLaunchSettings
        });

        let request = {
            "message": "ENCRYPT",
            sessions,
            password,
            overwrite: false
        };

        sendMessage(request, res => {
            if (res && !res.success && !mustConfirmPassword) {
                showConfirmPassword()
                pw2.focus()
                message("warn", "Password does not match previously used master password, type again to OVERWRITE", 10000);
            } else if (res && !res.success) {
                sendMessage({
                    ...request,
                    overwrite: true
                }, res => {
                    if (res.success) updateSpacedUsed()
                })
                hideConfirmPassword()
            } else {
                updateSpacedUsed()
                hideConfirmPassword()
            }
        });
    }
}

function loadChanges(refresh = true) {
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
        showConfirmPassword()
    }

    if (refresh) {
        sync.get('adblock', ({adblock}) => {
            if (adblock) {
                adblockCheckbox.checked = adblock;
                toggleOrSetAdblock(true)
            }
        });
        sync.get('unityLabel', ({unityLabel}) => {
            if (unityLabel) {
                unityLabelInput.value = unityLabel;
            }
        });

        populateUriInputs()
    }
}

function populateUriInputs() {
    let classicUriValue = defaultClassicUriValue;
    let unityUriValue = defaultUnityUriValue;
    sync.get('autoLaunchUris', ({autoLaunchUris}) => {
        if (autoLaunchUris) {
            classicUriValue = autoLaunchUris.classic || classicUriValue;
            unityUriValue = autoLaunchUris.unity || unityUriValue;
        }
        if (autoLaunchUris?.setIndividual) {
            document.getElementById('individual-uris').checked = true
            toggleOrSetIndividualUris(true)
        }
    });
    classicUriInput.value = classicUriValue;
    unityUriInput.value = unityUriValue;
}

function reset() {
    classicUriInput.value = defaultClassicUriValue;
    unityUriInput.value = defaultUnityUriValue;
    adblockCheckbox.checked = false;
    toggleOrSetAdblock();
    clearTable();
    clearJsonTextarea();
    addRow({}, 0)
}

function add() {
    const newRowIndex = getIndexAfterLastRow();
    const urlElement = addRow({}, newRowIndex);
    urlElement.childNodes[0].focus();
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
        document.getElementById("partitions").click()

        populateSettingsTable(sessionObj);
        populateUriInputs()
        message("success", "JSON config loaded", 2500, () =>
            message("warn", "You have unsaved changes!", 2500)
        );
        window.scrollTo(0, document.body.scrollHeight)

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

function showConfirmPassword() {
    confirmPassword.classList.add("password-input")
    confirmPassword.classList.remove("hidden")
    mustConfirmPassword = true
}

function hideConfirmPassword() {
    confirmPassword.classList.remove("password-input")
    confirmPassword.classList.add("hidden")
    mustConfirmPassword = false
}

function addRow(rowData, index) {
    const {url, partition, username, password, colour, classicUri, unityUri} = rowData;
    let deleteButtonID = `delete-button-${index}`;
    let copyButtonID = `copy-button-${index}`;

    const row = tableBody.insertRow(-1);
    const cell1 = row.insertCell(0);
    const cell2 = row.insertCell(1);
    const cell3 = row.insertCell(2);
    const cell4 = row.insertCell(3);
    const cell5 = row.insertCell(4);
    const cell6 = row.insertCell(5);
    const cell7 = row.insertCell(6);
    const cell8 = row.insertCell(7);
    const cell9 = row.insertCell(8);

    row.id = `row-${index}`;
    row.className = "settingsRow";
    cell1.innerHTML = `<input class="ant-input row-cell" name="url" value="${url || ""}"/>`;
    cell2.innerHTML = `<input class="ant-input row-cell input-120" name="partition" value="${partition || ""}"/>`;
    cell3.innerHTML = `<input class="ant-input row-cell input-120" name="username" value="${username || ""}"/>`;
    cell4.innerHTML = `<input class="ant-input row-cell" type="password" name="password" style="width:80px"/>`;
    cell4.childNodes[0].value = password || "";
    cell5.innerHTML = `<input class="ant-input row-cell color-picker" type="color" name="colour" value="${getHexColor(colour)}" style="width:100%"/>`;
    let deleteButton = `<button id="${deleteButtonID}" class="delete-button ant-btn ant-btn-danger-custom option-button-ml row-cell">
<svg viewBox="64 64 896 896" focusable="false" class="" data-icon="delete" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M360 184h-8c4.4 0 8-3.6 8-8v8h304v-8c0 4.4 3.6 8 8 8h-8v72h72v-80c0-35.3-28.7-64-64-64H352c-35.3 0-64 28.7-64 64v80h72v-72zm504 72H160c-17.7 0-32 14.3-32 32v32c0 4.4 3.6 8 8 8h60.4l24.7 523c1.6 34.1 29.8 61 63.9 61h454c34.2 0 62.3-26.8 63.9-61l24.7-523H888c4.4 0 8-3.6 8-8v-32c0-17.7-14.3-32-32-32zM731.3 840H292.7l-24.2-512h487l-24.2 512z"></path></svg>
</button>`;
    let copyButton = `<button id="${copyButtonID}" class="copy-button ant-btn option-button-ml row-cell">
    <svg viewBox="64 64 896 896" focusable="false" class="" data-icon="copy" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M832 64H296c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h496v688c0 4.4 3.6 8 8 8h56c4.4 0 8-3.6 8-8V96c0-17.7-14.3-32-32-32zM704 192H192c-17.7 0-32 14.3-32 32v530.7c0 8.5 3.4 16.6 9.4 22.6l173.3 173.3c2.2 2.2 4.7 4 7.4 5.5v1.9h4.2c3.5 1.3 7.2 2 11 2H704c17.7 0 32-14.3 32-32V224c0-17.7-14.3-32-32-32zM350 856.2L263.9 770H350v86.2zM664 888H414V746c0-22.1-17.9-40-40-40H232V264h432v624z"></path></svg>
</button>`;

    let classicUriInput = `<input class="ant-input row-cell" name="classicUri" value="${classicUri || ""}"/>`;
    let unityUriInput = `<input class="ant-input row-cell" name="unityUri" value="${unityUri || ""}"/>`;

    if ((classicUri !== undefined || unityUri !== undefined) && individualUris.checked) {
        cell6.innerHTML = classicUriInput
        cell7.innerHTML = unityUriInput
        cell8.innerHTML = copyButton
        cell9.innerHTML = deleteButton
    } else {
        cell6.innerHTML = copyButton
        cell7.innerHTML = deleteButton

    }

    document.getElementById(deleteButtonID).addEventListener("click", () => removeElement(row.id));
    document.getElementById(copyButtonID).addEventListener("click", () => duplicateElement(row.id));
    return cell1;
}

function removeElement(elementId) {
    const element = document.getElementById(elementId);
    element.parentNode.removeChild(element);
}

function duplicateElement(rowId) {
    const {rowData} = dataFromRow(document.getElementById(rowId))
    addRow(rowData, getIndexAfterLastRow());
}

function getIndexAfterLastRow() {
    return document.getElementsByClassName("settingsRow").length + 1;
}

// Convert css color name to hex
function getHexColor(colorStr) {
    if (!colorStr) return "#ffffff";

    const a = document.createElement('div');
    a.style.color = colorStr;
    const colors = window.getComputedStyle(document.body.appendChild(a))
        .color.match(/\d+/g)
        .map(a => parseInt(a, 10));

    document.body.removeChild(a);

    // https://stackoverflow.com/a/5624139
    return (colors.length >= 3) ? '#' + (((1 << 24) + (colors[0] << 16) + (colors[1] << 8) + colors[2]).toString(16).substr(1)) : false;
}

function openConfluencePage(e) {
    if (e && e.button <= 1) // 0 = Left click, 1 = Middle click
        window.open(confluenceURL)
}