const storage = chrome.storage.local;

const resetButton = document.querySelector('button.reset');
const submitButton = document.querySelector('button.submit');
const addButton = document.querySelector('button.add');
const toggleJsonButton = document.querySelector('button.json');
const tableBody = document.getElementById('session-data-body');
const textarea = document.querySelector('textarea');
const saveJson = document.querySelector('button#save-json');
const copyJson = document.querySelector('button#copy-settings');

loadChanges();

submitButton.addEventListener('click', saveChanges);
resetButton.addEventListener('click', reset);
addButton.addEventListener('click', add);
toggleJsonButton.addEventListener('click', toggleJson);
saveJson.addEventListener('click', saveFromJson);
copyJson.addEventListener('click', copyJsonToClipboard);

function saveChanges() {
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

        if(Object.keys(rowData).length > 0){
            data.push(rowData);
        }
    }

    const sessionsCode = JSON.stringify(data);

    if (!sessionsCode) {
        message('Error: No sessions specified');
        return;
    }

    const autoLaunchSettings = {
        classic: document.getElementById('classic-uri').value.trim(),
        unity: document.getElementById('unity-uri').value.trim()
    };

    storage.set({'autoLaunchUris': autoLaunchSettings}, () => {
    });

    storage.set({'adblock': document.getElementById('adblock').checked}, function () {
    });

    storage.set({'sessions': sessionsCode}, function () {
        message('Settings saved');
    });
    location.reload();
}

function loadChanges() {

    if (window.location.search.includes("popup=true")) {
        document.getElementById("info").style.display = "none";
        document.getElementById("back").style.display = "block";

    }

    storage.get('adblock', function (items) {
        if (items.adblock) {
            document.getElementById('adblock').checked = items.adblock;
        }
    });

    storage.get('sessions', function (items) {
        if (items.sessions) {
            const sessionObj = JSON.parse(items.sessions);
            populateSettingsTable(sessionObj);
            textarea.value = JSON.stringify(stripPasswords(sessionObj), null, 2);
            message('Loaded saved sessions.');
        } else {
            addRow({}, 0);
        }
    });

    storage.get('autoLaunchUris', items => {
        const classicUriInput = document.getElementById('classic-uri');
        const unityUriInput = document.getElementById('unity-uri');
        let classicUriValue = "/classic/priceFxWeb.html";
        let unityUriValue = "/app/#/login";

        if (items.autoLaunchUris) {
            classicUriValue = items.autoLaunchUris.classic ? items.autoLaunchUris.classic : classicUriValue;
            unityUriValue = items.autoLaunchUris.unity ? items.autoLaunchUris.unity : unityUriValue;
        }

        classicUriInput.value = classicUriValue;
        unityUriInput.value = unityUriValue;
    });
}

function reset() {
    storage.remove('adblock', function (items) {
    });
    storage.remove('autoLaunchUris', function (items) {
    });
    storage.remove('sessions', function (items) {
        message('Reset stored sessions');
    });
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

function saveFromJson() {
    const sessionsCode = textarea.value;

    storage.set({'sessions': sessionsCode}, function () {
        message('Settings saved');
    });
    location.reload();
}

function copyJsonToClipboard() {
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
}

function message(msg) {
    var message = document.querySelector('.message');
    message.innerText = msg;
    setTimeout(function () {
        message.innerText = '';
    }, 3000);
}

function populateSettingsTable(settings) {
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

function stripPasswords(sessionObj) {
    const noPasswords = [...sessionObj];

    for (let item of noPasswords)
        delete item.password;

    return noPasswords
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

