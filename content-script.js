var script = document.createElement('script');
script.type = 'text/javascript';
script.src = chrome.extension.getURL('doLogin.js');
document.body.appendChild(script);

var storage = chrome.storage.local;

//adblock
storage.get('adblock', function (items) {

    if (items.adblock) {

        var banner = document.getElementById("pfx-showcase-section");
        banner.parentNode.removeChild(banner);

        var loading = document.getElementById("loading");
        loading.parentNode.removeChild(loading);

        var css = '.pfx-login-window {left: 50% !important;}',
            head = document.head || document.getElementsByTagName('head')[0],
            style = document.createElement('style');

        style.type = 'text/css';
        if (style.styleSheet){
            style.styleSheet.cssText = css;
        } else {
            style.appendChild(document.createTextNode(css));
        }

        head.appendChild(style);
    }

});

var div = document.createElement("div");
div.id = "pfx-chrome-plugin-quicklogon-box";
div.style.fontFamily = "Verdana, Sans-serif";
div.style.position = "absolute";
div.style.zIndex = 1300100;
div.style.padding = "15px";
div.style.paddingTop = "0px";
div.style.borderRadius = "5px";
div.style.fontSize="small";

div.style.backgroundColor = "#fff";

var style_li="padding-top:5px;padding-bottom:5px;"

var content = "<h2 style='font-size: 1.5em; font-weight: bold;'>Quicklogon</h2>";
var contentGeneralMatch = "";
var contentExactMatch = "";

var optionsUrl = chrome.extension.getURL('options.html');


storage.get('sessions', function (items) {
    //console.log(items);

    if (items.sessions && items.sessions.length > 3) {

        var saved = JSON.parse(items.sessions)

        var hit = 0;
        content = content + "<ul>";
        for (var i = 0; i < saved.length; i++) {
            var item = saved[i];
            //console.log(item);

            var matchURL = item.url;
            if (RegExp(/\*/).test(matchURL)){
              //URLs with wildcard
              matchURL = RegExp(matchURL.replace(/([\.\-])/g, "\\$1").replace(/\*/g, ".*"));
              if (matchURL.test(window.location.href)){
                hit = hit + 1;
                contentGeneralMatch = contentGeneralMatch + "<li style=\""+ style_li + "\"><a href=\"#\" onclick=\"doLogin(\'" + item.username + "\',\'" + item.partition + "\',\'" + item.password + "\',\'" + item.colour + "\');\" >" + item.partition + " / " + item.username + "</a></li>";
              }
            } else {
              //non wildcard URLs
              matchURL = RegExp(matchURL.replace(/([\.\-])/g, "\\$1"));
              if (matchURL.test(window.location.href)){
                hit = hit + 1;
                contentExactMatch = contentExactMatch + "<li style=\""+ style_li +"background-color:#e7f5fe;\"><a href=\"#\" onclick=\"doLogin(\'" + item.username + "\',\'" + item.partition + "\',\'" + item.password + "\',\'" + item.colour + "\');\" >" + item.partition + " / " + item.username + "</a></li>";
              }
            }

            //if (matchURL.test(window.location.href)) {
            //    //console.log(item);
            //    hit = hit + 1;
            //    content = content + "<li><a href=\"#\" onclick=\"doLogin(\'" + item.username + "\',\'" + item.partition + "\',\'" + item.password + "\',\'" + item.colour + "\');\" >" + item.partition + " / " + item.username + "</a></li>";
            //}

        }
        content = content + contentExactMatch + "</ul>" + "" + "<ul>" + contentGeneralMatch + "</ul>";

        if (hit == 0)
            notFound();
        else
            content = content + "<br> +<a href='" + optionsUrl + "'>manage sessions</a>";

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
        if (!isLoginPage && window.location.hash === '#/login'){
            isLoginPage = document.getElementsByClassName('pfx-login').length>0;
        }

        if (isLoginPage) {
            div.style.display = "inline";
        }
        else {
            div.style.display = "none";

            var warningColour;
            var y = document.getElementsByClassName("pfx-mainNav");
            if (warningColour != null)
                for (i = 0; i < y.length; i++)
                    y[i].style.backgroundColor = warningColour;

        }

    }, 1000);

}, 100);


function notFound() {

    content += 'No saved session found for this environment,<br> set some session in the <a target="_blank" href="' +
        optionsUrl + '">options page</a> first.';

    div.innerHTML = content;

}


//document.body.appendChild(div);
