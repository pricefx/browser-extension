const {sendMessage} = chrome.runtime;

const resetSubmit = document.querySelector('button#reset-submit');
const reset = document.getElementById("reset");
const warning = document.getElementById("warning");
const shortcut = document.getElementById("shortcut");
const radiation = document.getElementById("radiation");

window.addEventListener('keypress', function (e) {
    if (e.key === "Enter") {
        handleResetSubmit()
    }
});

shortcut.addEventListener("click", (e) => {
    e.preventDefault();
    reset.value = "";
    radiation.setAttribute("fill", "#ff4d4f");
    const text = "RESET";
    let time = 0;
    text.split("").forEach(c => {
        setTimeout(() => {
            reset.value += c;
        },time);
        time += 100;
    })

});

resetSubmit.addEventListener('click', handleResetSubmit);
reset.addEventListener('focus', resetWarning);

function handleResetSubmit() {
    resetWarning();
    if (reset.value === "RESET") {
        let request = {message: "RESET"};

        sendMessage(request, null, (res) => {
            if (res && res.success) {
                window.location = "/html/popup.html"
            }
        })
    } else {
        warning.innerHTML = 'Entered text does not match "RESET"';
    }

}

function resetWarning() {
    warning.innerHTML = "&NonBreakingSpace;";
}
