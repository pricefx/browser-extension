var storage = chrome.storage.local;

var resetButton = document.querySelector('button.reset');
var submitButton = document.querySelector('button.submit');
var textarea = document.querySelector('textarea');

loadChanges();

submitButton.addEventListener('click', saveChanges);
resetButton.addEventListener('click', reset);

function saveChanges() {

    var sessionsCode = textarea.value;

    if (!sessionsCode) {
        message('Error: No sessions specified');
        return;
    }

    storage.set({'adblock': document.getElementById('adblock').checked}, function () {
    });

    storage.set({'sessions': sessionsCode}, function () {
        message('Settings saved');
    });
}

function loadChanges() {

    storage.get('adblock', function (items) {
        if (items.adblock) {
            document.getElementById('adblock').checked = items.adblock;
        }
    });

    storage.get('sessions', function (items) {
        if (items.sessions) {
            textarea.value = items.sessions;
            message('Loaded saved sessions.');
        }
    });
}

function reset() {

    storage.remove('adblock', function (items) {
    });
    storage.remove('sessions', function (items) {
        message('Reset stored sessions');
    });


    document.getElementById('adblock').checked = false;
    textarea.value = '';
}

function message(msg) {
    var message = document.querySelector('.message');
    message.innerText = msg;
    setTimeout(function () {
        message.innerText = '';
    }, 3000);
}
