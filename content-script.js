const storage = chrome.storage.local;
let readyFlag = false;

//adblock
storage.get("adblock", items => {
  if (items.adblock) {
    const removeElementById = id => {
      const element = document.getElementById(id);
      if(element){
        element.parentNode.removeChild(element);
      }
    };

    removeElementById("pfx-showcase-section");
    removeElementById("loading");

    const head = document.head || document.getElementsByTagName("head")[0];
    const style = document.createElement("style");
    style.type = "text/css";
    style.appendChild(
      document.createTextNode(".pfx-login-window {left: 50% !important;}")
    );
    head.appendChild(style);
  }
});

function doLogin(username, partition, password, colour) {

  if (partition == "*") {
    partition = prompt("Please enter partition name", "");
  }

  document.getElementsByName("username")[0].value = username;
  document.getElementsByName("partition")[0].value = partition;
  try {
    document.getElementsByName("password")[0].value = password;
  } catch (err) {}

  if (isClassicUI()) {
    // Auto-Login
    const enterKeyPress = new KeyboardEvent("keypress", {bubbles: true, cancelable: true, keyCode: 13});
    const loginButton = document.querySelector('input[name="password"]');
    console.log("loginButton ", loginButton);
    let res = loginButton.dispatchEvent(enterKeyPress);
    console.log(res)
    document.getElementsByClassName("buttonRounded")[0].textContent = "⏳";

  } else {
      const elements = [
        ...document.getElementsByName("username"),
        ...document.getElementsByName("partition"),
        ...document.getElementsByName("password")
    ];
    // Must interact with form fields otherwise form is submitted empty
    for (let el of elements) {
      const event = document.createEvent('HTMLEvents');
      event.initEvent('input', true, true);
      el.dispatchEvent(event);
    }
    const loginButton = document.getElementById("pfxui-login__submit-button");
    loginButton.click();
    loginButton.textContent = " ‎ ‎ ⏳ ‎ ‎ ";
  }

  if (colour) {
    sessionStorage.setItem("environmentColour", colour);
    applyEnvironmentColour();
  }
}

function createLogonMenu() {
  const div = document.createElement("div");
  div.id = "pfx-chrome-plugin-quicklogon-box";
  div.style.fontFamily = "Verdana, Sans-serif";
  div.style.position = "absolute";
  div.style.zIndex = 1300100;
  div.style.padding = "15px";
  div.style.paddingTop = "0px";
  div.style.borderRadius = "5px";
  div.style.fontSize = "small";
  div.style.backgroundColor = "#fff";
  div.style.boxShadow = "2px 2px 4px 1px rgba(0, 0, 0, 0.25)";
  div.style.display = "none";

  var content =
    "<h2 style='font-size: 1.5em; font-weight: bold;'>Quicklogon</h2>";

  div.style.display = "none";
  div.innerHTML = content;
  return div;
}
function checkLoginPage() {
  setInterval(() => {
    const isLoginUrl = window.location.hash.includes("login");
    const isClassicLogin = document.getElementById("pfx-login-section");
    const isUnityLogin = document.getElementsByClassName("pfxui-login").length > 0;
    const isLoginPage = isLoginUrl && (isClassicLogin || isUnityLogin);

    if (isLoginPage && !readyFlag){
      readyFlag = true;
      chrome.runtime.sendMessage({"message":"page_ready_for_login"})
    }
  }, 1000);
}

function isClassicUI() {
    return ['/classic/', 'priceFxWeb.html'].some(pathSubstring => window.location.pathname.includes(pathSubstring));
}

function applyEnvironmentColour(count = 0) {
  const colour = sessionStorage.getItem("environmentColour");
  if (colour && ['#fff', '#ffffff', 'white', 'White'].indexOf(colour) < 0) {
    if (isClassicUI()) {
      setTimeout(() => {
        const elements = document.getElementsByClassName("pfx-mainNav");
        if (elements.length > 0) {
          const elementsArray = Array.from(elements);
          elementsArray.push(document.querySelector("[eventproxy=isc_StatusBar_0]"));
          elementsArray.forEach(
            element => (element.style.backgroundColor = colour)
          );

        } else if (count < 5) {
          applyEnvironmentColour(count + 1);
        }
      }, 3000)

    } else {
      setTimeout(() => {
        const unityHeader = document.getElementById("pfx-page-header");
        const unityAppHeader = document.getElementsByClassName("sharedAppHeader")[0];

        if (unityHeader) {
          for (let el of unityHeader.childNodes) {
            if (el.nodeName === "DIV") {
              el.style.borderBottom = `${colour} solid 4px`;
              break;
            }
          }
          document.querySelector("body").style.borderBottom = `${colour} solid 8px`;
        } else if (unityAppHeader) {
          unityAppHeader.style.borderBottom = `${colour} solid 4px`;
          document.getElementById("root").style.borderBottom = `${colour} solid 8px`;

        } else if (count < 5) {
          applyEnvironmentColour(count + 1);
        }

      }, 3000)
    }
  }
}

function addListener() {
  chrome.runtime.onMessage.addListener(
      async function (request, sender, sendResponse) {
        if (request.message === "do_login") {
          const {partition, username, password, colour} = request;
          doLogin(username, partition, password, colour);
          sendResponse({done: true})

        } else if (request.message === "clear_local_session") {
          localStorage.clear();
        }
      }
  );

  // notify background.js that content-script running
  chrome.runtime.sendMessage({"message":"content_scrip_running"})

}

(() => {
  setTimeout(() => {
    checkLoginPage();
    applyEnvironmentColour();
    addListener();
  }, 100)

})();
