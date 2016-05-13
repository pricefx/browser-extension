var script = document.createElement('script');
script.type = 'text/javascript';
script.src = chrome.extension.getURL('doLogin.js');
document.body.appendChild(script);

var storage = chrome.storage.local;

var div = document.createElement("div");
div.id = "pfx-chrome-plugin-quicklogon-box";
div.style.width = "400px";
//div.style.height = "100px";
div.style.position = "absolute";
div.style.zIndex = 1300100;
//div.style.left = "-315px";

var content = "<h2>Quicklogon</h2>";

storage.get('sessions', function (items) {
    //console.log(items);

    if (items.sessions && items.sessions.length > 3) {

        var saved = JSON.parse(items.sessions)

        var hit = 0;
        for (var i = 0; i < saved.length; i++) {
            var item = saved[i];

            if (window.location.href.indexOf(item.url) > -1) {
                //console.log(item);
                hit = hit + 1;
                content = content + "<a href=\"#\" onclick=\"doLogin(\'" + item.username + "\',\'" + item.partition + "\',\'" + item.password + "\');\" >" + item.partition + " / " + item.username + "</p>";
            }
        }

        if (hit == 0) notFound();

        div.innerHTML = content;

    } else {
        notFound();
    }

});

div.style.display = "none";
div.innerHTML = content;

setTimeout(function () {

    document.body.insertBefore(div, document.body.childNodes[0]);

    setInterval(function () {

        var x = document.getElementsByTagName("td");

        var isLoginPage = false;
        var i;

        for (i = 0; i < x.length; i++)
            if (x[i].innerText == "Login") {
                isLoginPage = true;
                break;
            }

        if (isLoginPage) {
            div.style.display = "inline";
        }
        else {
            div.style.display = "none";
        }


    }, 1000);

}, 100);


function notFound() {

    var optionsUrl = chrome.extension.getURL('options.html');
    content += 'No saved session found for this environment,<br> set some session in the <a target="_blank" href="' +
        optionsUrl + '">options page</a> first.';

    div.innerHTML = content;

}


//document.body.appendChild(div);

