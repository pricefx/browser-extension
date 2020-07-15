const {sendMessage} = chrome.runtime;

const encryptSubmit = document.querySelector('button#encrypt-password-submit');
const password = document.getElementById("password");
const warning = document.getElementById("warning");

encryptSubmit.addEventListener('click', handleDecryptSubmit);
password.addEventListener('focus', resetWarning);
window.addEventListener('keypress', function (e) {
    if (e.key === "Enter") {
        handleDecryptSubmit()
    }
});

init()

function init() {
    displayVersion(document.getElementById("version"))
}

function message(msg) {
    var message = document.querySelector('.message');
    setTimeout(function () {
        message.innerText = '';
    }, 3000);
}


function removeElement(elementId) {
    const element = document.getElementById(elementId);
    element.parentNode.removeChild(element);
}

function handleDecryptSubmit() {
    resetWarning();
    if (password.value !== "") {
        let request = {
            message: "GET_SESSIONS",
            password: password.value
        };

        sendMessage(request, (res) => {
            if (res) {
                if (res._decryptedSessions) {
                    window.location.href = "/html/popup.html"
                } else {
                    warning.innerHTML = "Password incorrect!";
                }
            }
        })
    } else {
        warning.innerHTML = "Password empty!";
    }

}

function resetWarning() {
    warning.innerHTML = "&NonBreakingSpace;";
}
