const {local} = chrome.storage;
const {sendMessage} = chrome.runtime;

const resetButton = document.querySelector('button.reset');
const submitButton = document.querySelector('button.submit');
const addButton = document.querySelector('button.add');
const toggleJsonButton = document.querySelector('button.json');
const tableBody = document.getElementById('session-data-body');
const textarea = document.querySelector('textarea');
const loadJson = document.querySelector('button#load-json');
const copyJson = document.querySelector('button#copy-settings');
const encryptSubmit = document.querySelector('button#encrypt-password-submit');
const pw1 = document.getElementById("password-1");
const pw2 = document.getElementById("password-2");

let _decryptedSessions = null;

init();

submitButton.addEventListener('click', saveChanges);
resetButton.addEventListener('click', reset);
addButton.addEventListener('click', add);
toggleJsonButton.addEventListener('click', toggleJson);
loadJson.addEventListener('click', loadFromJson);
copyJson.addEventListener('click', copyJsonToClipboard);

// encryptSubmit.addEventListener('click', handleEncryptSubmit);


function init() {
    sendMessage({"message": "GET_SESSIONS"}, null, (res) => {
        if (res._decryptedSessions) {
            _decryptedSessions = res._decryptedSessions;

        } else if (res._encryptedSessions) {
            window.location = "/auth.html"
        }

        loadChanges();


    })
}

function validatePassword() {
    let password = null;

    if (pw1.value === "") {
        alert("Encryption password required to save configuration");

    } else if (pw1.value !== pw2.value) {
        alert("Passwords do not match!");

    } else if (pw1.value.length < 8) {
        alert("Minimum password length: 8!");

    } else {
        password = pw1.value;
    }

    return password;
}

function saveChanges() {
    const password = validatePassword();

    if (password) {
        const tbody = document.getElementById('session-data-body');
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
                data.push(rowData);
            }
        }

        const sessions = JSON.stringify(data);

        const autoLaunchSettings = {
            classic: document.getElementById('classic-uri').value.trim(),
            unity: document.getElementById('unity-uri').value.trim()
        };

        local.set({'autoLaunchUris': autoLaunchSettings}, () => {
        });

        local.set({'adblock': document.getElementById('adblock').checked}, function () {
        });

        sendMessage({
            "message": "ENCRYPT",
            sessions,
            password,
            overwrite: false
        }, null, (res) => {
            if (!res.success) {
                const confirmation = confirm("WARNING: New password does not match previously used master password.\nWould you like to OVERWRITE the master password ?");
                if (confirmation) {
                    sendMessage({
                        "message": "ENCRYPT",
                        sessions,
                        password,
                        overwrite: true
                    })
                }
            }
        });
        location.reload();
    }
}

function loadChanges() {
    if (window.location.search.includes("popup=true")) {
        document.getElementById("back").style.display = "block";
    }

    if (_decryptedSessions) {
        const sessionObj = JSON.parse(_decryptedSessions);
        populateSettingsTable(sessionObj);
        textarea.value = JSON.stringify(sessionObj, null, 2);
        message('Loaded saved sessions.');
    } else {
        addRow({}, 0);
    }


    local.get('adblock', ({adblock}) => {
        if (adblock) {
            document.getElementById('adblock').checked = adblock;
        }
    });


    local.get('autoLaunchUris', ({autoLaunchUris}) => {
        const classicUriInput = document.getElementById('classic-uri');
        const unityUriInput = document.getElementById('unity-uri');
        let classicUriValue = "/classic/priceFxWeb.html";
        let unityUriValue = "/app/#/login";

        if (autoLaunchUris) {
            classicUriValue = autoLaunchUris.classic ? autoLaunchUris.classic : classicUriValue;
            unityUriValue = autoLaunchUris.unity ? autoLaunchUris.unity : unityUriValue;
        }

        classicUriInput.value = classicUriValue;
        unityUriInput.value = unityUriValue;
    });
}

function reset() {
    local.remove('adblock');
    local.remove('autoLaunchUris');
    local.remove('sessions');
    message('Reset stored sessions');

    location.reload();
}

function add() {
    const newRowIndex = document.getElementsByClassName("settingsRow").length + 1;
    const urlElement = addRow({}, newRowIndex);
    urlElement.childNodes[0].focus();
}

function toggleJson() {
    const jsonTable = document.getElementById("json-data");

    if (jsonTable.style.display === "none") {
        jsonTable.style.display = "block";
        toggleJsonButton.innerHTML = "Hide JSON";
    } else {
        jsonTable.style.display = "none";
        toggleJsonButton.innerHTML = "Show JSON";
    }
}

function loadFromJson() {
    const sessionObj = JSON.parse(textarea.value);
    populateSettingsTable(sessionObj);
    toggleJson();
}

function copyJsonToClipboard() {
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
}

function message(msg) {
    var message = document.querySelector('.message');
    setTimeout(function () {
        // message.innerText = '';
    }, 3000);
}

function populateSettingsTable(settings) {
    tableBody.innerHTML = "";
    for (const [index, setting] of settings.entries()) {
        addRow(setting, index)
    }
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
    cell1.innerHTML = `<input name="url" value="${rowData.url || ""}"/>`;
    cell2.innerHTML = `<input name="partition" value="${rowData.partition || ""}" style="width:120px"/>`;
    cell3.innerHTML = `<input name="username" value="${rowData.username || ""}" style="width:120px"/>`;
    cell4.innerHTML = `<input type="password" name="password" style="width:80px"/>`;
    cell4.childNodes[0].value = rowData.password || "";
    cell5.innerHTML = `<input type="color" name="colour" value="${getHexColor(rowData.colour)}" style="width:100%"/>`;
    cell6.innerHTML = `<button id="${deleteButtonID}" class="delete-button" style="margin-left:24px">❌</button>`;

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
    const colors = window.getComputedStyle(document.body.appendChild(a)).color.match(/\d+/g).map(function (a) {
        return parseInt(a, 10);
    });
    document.body.removeChild(a);
    return (colors.length >= 3) ? '#' + (((1 << 24) + (colors[0] << 16) + (colors[1] << 8) + colors[2]).toString(16).substr(1)) : false;
}

