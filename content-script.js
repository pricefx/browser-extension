const storage = chrome.storage.local;
const optionsUrl = chrome.runtime.getURL("options.html");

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

const getButtonDefinition = (
  { username, partition, password, colour },
  extraStyle
) =>
  `<li style="padding-top:5px;padding-bottom:5px;${extraStyle}">
        <a
            data-username="${username}"
            data-partition="${partition}"
            data-password="${password}"
            data-colour="${colour}">
            ${partition} / ${username}
        </a>
    </li>`;

const getButtonList = (items, extraStyle) =>
  `<ul>${items.map(item => getButtonDefinition(item, extraStyle)).join("")}</ul>`;

function notFound() {
  return `No saved session found for this environment,<br> set some session in the <a target="_blank" href="${optionsUrl}">options page</a> first.`;
}

function getSessionList(callback) {
  storage.get("sessions", items => {
    if (items.sessions && items.sessions.length > 3) {
      const savedSessions = JSON.parse(items.sessions);

      const generalMatchItems = [];
      const exactMatchItems = [];

      savedSessions.forEach(item => {
        var matchURL = item.url;
        if (RegExp(/\*/).test(matchURL)) {
          //URLs with wildcard
          matchURL = RegExp(
            matchURL.replace(/([\.\-])/g, "\\$1").replace(/\*/g, ".*")
          );
          if (matchURL.test(window.location.href)) {
            generalMatchItems.push(item);
          }
        } else {
          //non wildcard URLs
          matchURL = RegExp(matchURL.replace(/([\.\-])/g, "\\$1"));
          if (matchURL.test(window.location.href)) {
            exactMatchItems.push(item);
          }
        }
      });

      if (exactMatchItems.length || generalMatchItems.length) {
        callback(
          getButtonList(exactMatchItems, "background-color:#e7f5fe;") +
            getButtonList(generalMatchItems) +
            `<br> +<a target="_blank" href='${optionsUrl}'>manage sessions</a>`
        );
        return;
      }
    }
    callback(notFound());
  });
}

function doLogin(username, partition, password, colour) {
  var classicUI = window.location.hash !== "#/login";

  if (partition == "*") {
    partition = prompt("Please enter partition name", "");
  }

  document.getElementsByName("username")[0].value = username;
  document.getElementsByName("partition")[0].value = partition;
  try {
    document.getElementsByName("password")[0].value = password;
  } catch (err) {}

  if (classicUI) {
    //TODO: button click, not working
    //isc_ButtonItem_1.handleClick();
    if (colour) {
      setTimeout(function() {
        const elements = document.getElementsByClassName("pfx-mainNav");
        Array.from(elements).forEach(
          element => (element.style.backgroundColor = colour)
        );
      }, 5000);
    }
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

    if (colour != null) {
      setTimeout(function() {
        var div = document.createElement("div");
        div.id = "pfx-environment-indication";
        div.style.position = "absolute";
        div.style.top = "10px";
        div.style.zIndex = 1300100;
        div.style.paddingLeft = "20px";
        div.style.paddingBottom = "20px";
        div.style.borderRadius = "5px";
        div.style.borderWidth = "10px";
        div.style.fontSize = "small";
        div.style.minWidth = "10px;";
        div.style.minHeight = "20px;";
        div.style.backgroundColor = colour;
        document.body.insertBefore(div, document.body.childNodes[0]);
      }, 5000);
    }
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
  div.style.display = "none";

  var content =
    "<h2 style='font-size: 1.5em; font-weight: bold;'>Quicklogon</h2>";

  div.style.display = "none";
  div.innerHTML = content;
  return div;
}

function addQuickLogon() {
  const div = createLogonMenu();
  getSessionList(list => {
    div.innerHTML += list;
    const buttons = Array.from(div.getElementsByTagName("a"));
    buttons.forEach(button => {
      button.addEventListener(
        "click",
        ({ target }) => {
          if (target.getAttributeNames().includes("data-username")) {
            doLogin(
              target.getAttribute("data-username"),
              target.getAttribute("data-partition"),
              target.getAttribute("data-password"),
              target.getAttribute("data-colour")
            );
          }
        },
        false
      );
    });
  });
  div.style.display = "inline";
  document.body.insertBefore(div, document.body.childNodes[0]);

  setInterval(() => {
    var elements = document.getElementsByTagName("td");
    var isLoginPage = Array.from(elements).some(el => el.innerText === "Login");

    if (!isLoginPage && window.location.hash === "#/login") {
      isLoginPage = document.getElementsByClassName("pfxui-login").length > 0;
    }

    div.style.display = isLoginPage ? "inline" : "none";
  }, 1000);
}

(() => {
  setTimeout(addQuickLogon, 100);
})();
