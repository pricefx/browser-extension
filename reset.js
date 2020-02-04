const {sendMessage} = chrome.runtime;

const resetSubmit = document.querySelector('button#reset-submit');
const reset = document.getElementById("reset");
const warning = document.getElementById("warning");
const shortcut = document.getElementById("shortcut");
const radiation = document.getElementById("radiation");
shortcut.addEventListener("click", (e) => {
    e.preventDefault();
    reset.value = "RESET";
    radiation.setAttribute("fill", "red");
});

resetSubmit.addEventListener('click', handleResetSubmit);
reset.addEventListener('focus', resetWarning);

function handleResetSubmit() {
    resetWarning();
    if (reset.value === "RESET") {
        let request = {message: "RESET"};

        sendMessage(request, null, (res) => {
            if (res && res.success) {
                window.location = "/popup.html"
            }
        })
    } else {
        warning.innerHTML = 'Please confirm, by entering RESET above';
    }

}

function resetWarning() {
    warning.innerHTML = "&NonBreakingSpace;";
}
